import { supabase } from "@/supabase/client";
import { deleteRow, fetchAllRows, insertRow, sendRequest, updateChangedRow } from "@/supabase/table-rows-api";
import { type DateString } from "@/utils/date";

import { type IntervalMonths, type Preventive, type PreventiveCategory } from "../models";
import { type RecordTable } from "../use-server-collection";

type PreventiveRow = {
  id: string;
  pet_id: string;
  category: PreventiveCategory;
  name: string;
  interval_months: IntervalMonths;
  season_start_month: number | null;
  season_end_month: number | null;
  remind_enabled: boolean;
};

type DoseRow = { preventive_id: string; given_on: DateString };

const table = "preventives";
const doseTable = "preventive_doses";

const toPreventive = (row: PreventiveRow, givenDates: readonly DateString[]): Preventive => {
  return {
    id: row.id,
    petId: row.pet_id,
    category: row.category,
    name: row.name,
    intervalMonths: row.interval_months,
    season:
      row.season_start_month === null || row.season_end_month === null
        ? null
        : { startMonth: row.season_start_month, endMonth: row.season_end_month },
    isReminderEnabled: row.remind_enabled,
    givenDates,
  };
};

const toValues = (record: Preventive) => {
  return {
    category: record.category,
    name: record.name,
    interval_months: record.intervalMonths,
    season_start_month: record.season?.startMonth ?? null,
    season_end_month: record.season?.endMonth ?? null,
    remind_enabled: record.isReminderEnabled,
  };
};

/** その日の分が、ほかの端末でもうついているときは、そのままにする */
const insertDoses = (record: Preventive, dates: readonly DateString[]) => {
  return sendRequest(
    supabase.from(doseTable).upsert(
      dates.map((date) => {
        return { preventive_id: record.id, pet_id: record.petId, given_on: date };
      }),
      { onConflict: "preventive_id,given_on", ignoreDuplicates: true },
    ),
  );
};

/** 「あげた日」を直す。消すのと足すのを分けると、途中で切れたときに記録がなくなるので、1回で書き換える */
const moveDose = async (record: Preventive, from: DateString, to: DateString) => {
  const rows = await sendRequest(
    supabase
      .from(doseTable)
      .update({ given_on: to })
      .eq("preventive_id", record.id)
      .eq("given_on", from)
      .select("preventive_id, given_on"),
  );

  // 前に押したときに書き換えは済んでいて、返事だけが届かなかったとき
  if (rows?.length === 0) {
    await insertDoses(record, [to]);
  }
};

const fetchPreventives = (petId: string) => {
  return fetchAllRows((from, to) => {
    return supabase
      .from(table)
      .select("id, pet_id, category, name, interval_months, season_start_month, season_end_month, remind_enabled")
      .eq("pet_id", petId)
      .order("created_at")
      .order("id")
      .range(from, to)
      .overrideTypes<PreventiveRow[], { merge: false }>();
  });
};

/** 薬と一緒に読むと、1000行を超えた分がエラーなしで欠けるので、分けて読む */
const fetchDoses = (petId: string) => {
  return fetchAllRows((from, to) => {
    return supabase
      .from(doseTable)
      .select("preventive_id, given_on")
      .eq("pet_id", petId)
      .order("given_on")
      .order("id")
      .range(from, to)
      .overrideTypes<DoseRow[], { merge: false }>();
  });
};

export const preventiveTable: RecordTable<Preventive> = {
  kind: "preventives",
  fetchByPet: async (petId) => {
    const [rows, doses] = await Promise.all([fetchPreventives(petId), fetchDoses(petId)]);

    return rows.flatMap((row) => {
      const givenDates = doses
        .filter((dose) => {
          return dose.preventive_id === row.id;
        })
        .map((dose) => {
          return dose.given_on;
        });

      // 追加の途中で切れて、あげた日が保存されなかった薬。「保存できませんでした」と伝えたので、一覧にも出さない
      return givenDates.length === 0 ? [] : [toPreventive(row, givenDates)];
    });
  },
  create: async (record) => {
    const isRetry = await insertRow(table, record.id, record.petId, toValues(record));

    await insertDoses(record, record.givenDates);

    // 前に押したときの「あげた日」が残っていることがある。今の入力に合わせる
    if (isRetry) {
      await sendRequest(
        supabase
          .from(doseTable)
          .delete()
          .eq("preventive_id", record.id)
          .not("given_on", "in", `(${record.givenDates.join(",")})`),
      );
    }
  },
  update: async (record, previous) => {
    await updateChangedRow(table, record.id, toValues(record), previous && toValues(previous));

    const previousDates = previous?.givenDates ?? [];
    const addedDates = record.givenDates.filter((date) => {
      return !previousDates.includes(date);
    });
    const removedDates = previousDates.filter((date) => {
      return !record.givenDates.includes(date);
    });

    if (addedDates.length === 1 && removedDates.length === 1) {
      await moveDose(record, removedDates[0], addedDates[0]);

      return;
    }

    if (addedDates.length > 0) {
      await insertDoses(record, addedDates);
    }

    if (removedDates.length > 0) {
      await sendRequest(supabase.from(doseTable).delete().eq("preventive_id", record.id).in("given_on", removedDates));
    }
  },
  // あげた日は、データベースが一緒に消す
  remove: (recordId) => {
    return deleteRow(table, recordId);
  },
};
