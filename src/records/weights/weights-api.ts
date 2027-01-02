import { supabase } from "@/supabase/client";
import { deleteRow, fetchAllRows, insertRow, updateChangedRow } from "@/supabase/table-rows-api";
import { type DateString } from "@/utils/date";

import { type WeightRecord } from "../models";
import { type RecordTable } from "../use-server-collection";

type WeightRow = {
  id: string;
  pet_id: string;
  weight_kg: number;
  measured_on: DateString;
  notes: string | null;
  vet_visit_id: string | null;
};

const table = "weights";

const toWeight = (row: WeightRow): WeightRecord => {
  return {
    id: row.id,
    petId: row.pet_id,
    weightKg: row.weight_kg,
    measuredOn: row.measured_on,
    notes: row.notes,
    vetVisitId: row.vet_visit_id,
  };
};

/** 通院メモとのつながりは送らない。つなぐのは visit-weight-api.ts、外すのはデータベースが行う */
const toValues = (record: WeightRecord) => {
  return {
    weight_kg: record.weightKg,
    measured_on: record.measuredOn,
    notes: record.notes,
  };
};

export const weightTable: RecordTable<WeightRecord> = {
  kind: "weights",
  // 同じ日の記録は追加した順に並べるので、追加した順で読む
  fetchByPet: async (petId) => {
    const rows = await fetchAllRows((from, to) => {
      return supabase
        .from(table)
        .select("id, pet_id, weight_kg, measured_on, notes, vet_visit_id")
        .eq("pet_id", petId)
        .order("created_at")
        .order("id")
        .range(from, to)
        .overrideTypes<WeightRow[], { merge: false }>();
    });

    return rows.map(toWeight);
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
