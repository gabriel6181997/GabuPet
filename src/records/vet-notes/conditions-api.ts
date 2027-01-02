import { supabase } from "@/supabase/client";
import { deleteRow, fetchAllRows, insertRow, updateChangedRow } from "@/supabase/table-rows-api";
import { type DateString } from "@/utils/date";

import { type ConditionLog } from "../models";
import { type ConditionLevel, type DayPeriod } from "../types";
import { type RecordTable } from "../use-server-collection";

type ConditionRow = {
  id: string;
  pet_id: string;
  vet_note_id: string;
  logged_on: DateString;
  period: DayPeriod;
  energy: ConditionLevel;
  appetite: ConditionLevel;
  notes: string | null;
};

const table = "condition_logs";

const toCondition = (row: ConditionRow): ConditionLog => {
  return {
    id: row.id,
    petId: row.pet_id,
    vetNoteId: row.vet_note_id,
    loggedOn: row.logged_on,
    period: row.period,
    energy: row.energy,
    appetite: row.appetite,
    notes: row.notes,
  };
};

const toValues = (record: ConditionLog) => {
  return {
    vet_note_id: record.vetNoteId,
    logged_on: record.loggedOn,
    period: record.period,
    energy: record.energy,
    appetite: record.appetite,
    notes: record.notes,
  };
};

export const conditionTable: RecordTable<ConditionLog> = {
  kind: "conditions",
  // 同じ日の同じ時間帯の記録は追加した順に並べるので、追加した順で読む
  fetchByPet: async (petId) => {
    const rows = await fetchAllRows((from, to) => {
      return supabase
        .from(table)
        .select("id, pet_id, vet_note_id, logged_on, period, energy, appetite, notes")
        .eq("pet_id", petId)
        .order("created_at")
        .order("id")
        .range(from, to)
        .overrideTypes<ConditionRow[], { merge: false }>();
    });

    return rows.map(toCondition);
  },
  create: (record) => {
    return insertRow(table, record.id, record.petId, toValues(record));
  },
  update: (record, previous) => {
    return updateChangedRow(table, record.id, toValues(record), previous && toValues(previous));
  },
  remove: (recordId) => {
    return deleteRow(table, recordId);
  },
};
