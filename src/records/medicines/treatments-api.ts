import { supabase } from "@/supabase/client";
import { deleteRow, fetchAllRows, insertRow, sendRequest, updateChangedRow } from "@/supabase/table-rows-api";
import { addDays, type DateString, parseDate, toDateString } from "@/utils/date";
import { parseTimestamp, toTimeString } from "@/utils/time";

import { type Treatment, type TreatmentDose, type TreatmentSchedule } from "../models";
import { type TreatmentSlot } from "../types";
import { type RecordTable } from "../use-server-collection";
import { findDose, treatmentSlots } from "./treatment-schedule";

type TreatmentRow = {
  id: string;
  pet_id: string;
  name: string;
  dose: string;
  start_on: DateString;
  end_on: DateString | null;
  remind_enabled: boolean;
  notes: string | null;
};

type ScheduleRow = { treatment_id: string; slot: TreatmentSlot; time_of_day: string };

type DoseRow = { treatment_id: string; slot: TreatmentSlot; scheduled_on: DateString; given_at: string };

const table = "treatments";
const scheduleTable = "treatment_schedules";
const doseTable = "treatment_doses";

/** あげた記録を読む日数。1日に何回もたまるのに、画面で使うのは今日の分だけなので、最近の分だけを読む */
const doseDays = 7;

const toSchedule = (row: ScheduleRow): TreatmentSchedule => {
  // データベースからは 08:00:00 の形で返る
  return { slot: row.slot, time: row.time_of_day.slice(0, 5) };
};

const toDose = (row: DoseRow): TreatmentDose => {
  return { slot: row.slot, scheduledOn: row.scheduled_on, givenTime: toTimeString(parseTimestamp(row.given_at)) };
};

const toTreatment = (
  row: TreatmentRow,
  schedules: readonly TreatmentSchedule[],
  doses: readonly TreatmentDose[],
): Treatment => {
  return {
    id: row.id,
    petId: row.pet_id,
    name: row.name,
    dose: row.dose,
    schedules,
    startOn: row.start_on,
    endOn: row.end_on,
    isReminderEnabled: row.remind_enabled,
    notes: row.notes,
    doses,
  };
};

const toValues = (record: Treatment) => {
  return {
    name: record.name,
    dose: record.dose,
    start_on: record.startOn,
    end_on: record.endOn,
    remind_enabled: record.isReminderEnabled,
    notes: record.notes,
  };
};

const toGivenAt = (dose: TreatmentDose) => {
  const [hours, minutes] = dose.givenTime.split(":").map(Number);
  const date = parseDate(dose.scheduledOn);
  date.setHours(hours, minutes);

  return date.toISOString();
};

/** 足したタイミングと、時刻を変えたタイミングを保存する */
const saveSchedules = (record: Treatment, schedules: readonly TreatmentSchedule[]) => {
  return sendRequest(
    supabase.from(scheduleTable).upsert(
      schedules.map((schedule) => {
        return {
          treatment_id: record.id,
          pet_id: record.petId,
          slot: schedule.slot,
          time_of_day: schedule.time,
        };
      }),
      { onConflict: "treatment_id,slot" },
    ),
  );
};

/** 自分で外したタイミングだけを消す。ほかの端末で足したものは残す */
const deleteSchedules = (record: Treatment, schedules: readonly TreatmentSchedule[]) => {
  const slots = schedules.map((schedule) => {
    return schedule.slot;
  });

  return sendRequest(supabase.from(scheduleTable).delete().eq("treatment_id", record.id).in("slot", slots));
};

/** 今の入力にないタイミングを消す */
const deleteOtherSchedules = (record: Treatment) => {
  const slots = record.schedules.map((schedule) => {
    return schedule.slot;
  });

  return sendRequest(
    supabase
      .from(scheduleTable)
      .delete()
      .eq("treatment_id", record.id)
      .not("slot", "in", `(${slots.join(",")})`),
  );
};

/** その分が、ほかの端末でもうついているときは、先につけた時刻を残す */
const insertDose = (record: Treatment, dose: TreatmentDose) => {
  return sendRequest(
    supabase.from(doseTable).upsert(
      {
        treatment_id: record.id,
        pet_id: record.petId,
        slot: dose.slot,
        scheduled_on: dose.scheduledOn,
        given_at: toGivenAt(dose),
      },
      { onConflict: "treatment_id,scheduled_on,slot", ignoreDuplicates: true },
    ),
  );
};

const deleteDose = (record: Treatment, dose: TreatmentDose) => {
  return sendRequest(
    supabase
      .from(doseTable)
      .delete()
      .eq("treatment_id", record.id)
      .eq("slot", dose.slot)
      .eq("scheduled_on", dose.scheduledOn),
  );
};

const fetchTreatments = (petId: string) => {
  return fetchAllRows((from, to) => {
    return supabase
      .from(table)
      .select("id, pet_id, name, dose, start_on, end_on, remind_enabled, notes")
      .eq("pet_id", petId)
      .order("created_at")
      .order("id")
      .range(from, to)
      .overrideTypes<TreatmentRow[], { merge: false }>();
  });
};

const fetchSchedules = (petId: string) => {
  return fetchAllRows((from, to) => {
    return supabase
      .from(scheduleTable)
      .select("treatment_id, slot, time_of_day")
      .eq("pet_id", petId)
      .order("id")
      .range(from, to)
      .overrideTypes<ScheduleRow[], { merge: false }>();
  });
};

const fetchRecentDoses = (petId: string) => {
  return fetchAllRows((from, to) => {
    return supabase
      .from(doseTable)
      .select("treatment_id, slot, scheduled_on, given_at")
      .eq("pet_id", petId)
      .gte("scheduled_on", addDays(toDateString(new Date()), -doseDays))
      .order("scheduled_on")
      .order("id")
      .range(from, to)
      .overrideTypes<DoseRow[], { merge: false }>();
  });
};

export const treatmentTable: RecordTable<Treatment> = {
  kind: "treatments",
  fetchByPet: async (petId) => {
    const [rows, scheduleRows, doseRows] = await Promise.all([
      fetchTreatments(petId),
      fetchSchedules(petId),
      fetchRecentDoses(petId),
    ]);

    return rows.flatMap((row) => {
      const schedules = scheduleRows
        .filter((schedule) => {
          return schedule.treatment_id === row.id;
        })
        .map(toSchedule)
        .sort((a, b) => {
          return treatmentSlots.indexOf(a.slot) - treatmentSlots.indexOf(b.slot);
        });
      const doses = doseRows
        .filter((dose) => {
          return dose.treatment_id === row.id;
        })
        .map(toDose);

      // 追加の途中で切れて、時間が保存されなかった薬。「保存できませんでした」と伝えたので、一覧にも出さない
      return schedules.length === 0 ? [] : [toTreatment(row, schedules, doses)];
    });
  },
  create: async (record) => {
    const isRetry = await insertRow(table, record.id, record.petId, toValues(record));

    await saveSchedules(record, record.schedules);

    // 前に押したときのタイミングが残っていることがある。今の入力に合わせる
    if (isRetry) {
      await deleteOtherSchedules(record);
    }
  },
  update: async (record, previous) => {
    await updateChangedRow(table, record.id, toValues(record), previous && toValues(previous));

    const previousSchedules = previous?.schedules ?? [];
    const changedSchedules = record.schedules.filter((schedule) => {
      return !previousSchedules.some((other) => {
        return other.slot === schedule.slot && other.time === schedule.time;
      });
    });
    const removedSchedules = previousSchedules.filter((schedule) => {
      return !record.schedules.some((other) => {
        return other.slot === schedule.slot;
      });
    });

    // 途中で切れても時間が1つもない薬にならないように、消すのはあとにする
    if (changedSchedules.length > 0) {
      await saveSchedules(record, changedSchedules);
    }

    if (removedSchedules.length > 0) {
      await deleteSchedules(record, removedSchedules);
    }

    const addedDoses = record.doses.filter((dose) => {
      return !previous || !findDose(previous, dose.slot, dose.scheduledOn);
    });
    const removedDoses = (previous?.doses ?? []).filter((dose) => {
      return !findDose(record, dose.slot, dose.scheduledOn);
    });

    await Promise.all([
      ...addedDoses.map((dose) => {
        return insertDose(record, dose);
      }),
      ...removedDoses.map((dose) => {
        return deleteDose(record, dose);
      }),
    ]);
  },
  // 時間とあげた記録は、データベースが一緒に消す
  remove: (recordId) => {
    return deleteRow(table, recordId);
  },
};
