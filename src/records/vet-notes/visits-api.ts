import { supabase } from "@/supabase/client";
import { deleteRow, fetchAllRows, insertRow, updateChangedRow } from "@/supabase/table-rows-api";
import { type DateString } from "@/utils/date";

import { type VetVisit, type VetVisitTest } from "../models";
import { type RecordTable } from "../use-server-collection";
import { fetchOrderedRows, saveOrderedRows } from "./ordered-rows-api";

type VisitRow = {
  id: string;
  pet_id: string;
  vet_note_id: string;
  visited_on: DateString;
  clinic_name: string | null;
  weight_kg: number | null;
  temperature_c: number | null;
  vet_said: string | null;
  next_visit_on: DateString | null;
  remind_enabled: boolean;
};

const table = "vet_visits";

const testSource = {
  table: "vet_visit_tests",
  parentColumn: "vet_visit_id",
  columns: ["name", "result"],
} as const;

const toVisit = (row: VisitRow, tests: readonly VetVisitTest[]): VetVisit => {
  return {
    id: row.id,
    petId: row.pet_id,
    vetNoteId: row.vet_note_id,
    visitedOn: row.visited_on,
    clinicName: row.clinic_name,
    weightKg: row.weight_kg,
    temperatureC: row.temperature_c,
    tests,
    vetSaid: row.vet_said,
    nextVisitOn: row.next_visit_on,
    isReminderEnabled: row.remind_enabled,
  };
};

const toValues = (record: VetVisit) => {
  return {
    vet_note_id: record.vetNoteId,
    visited_on: record.visitedOn,
    clinic_name: record.clinicName,
    weight_kg: record.weightKg,
    temperature_c: record.temperatureC,
    vet_said: record.vetSaid,
    next_visit_on: record.nextVisitOn,
    remind_enabled: record.isReminderEnabled,
  };
};

const fetchVisits = (petId: string) => {
  return fetchAllRows((from, to) => {
    return supabase
      .from(table)
      .select(
        "id, pet_id, vet_note_id, visited_on, clinic_name, weight_kg, temperature_c, vet_said, next_visit_on, remind_enabled",
      )
      .eq("pet_id", petId)
      .order("created_at")
      .order("id")
      .range(from, to)
      .overrideTypes<VisitRow[], { merge: false }>();
  });
};

export const visitTable: RecordTable<VetVisit> = {
  kind: "vetVisits",
  fetchByPet: async (petId) => {
    const [rows, tests] = await Promise.all([
      fetchVisits(petId),
      fetchOrderedRows<VetVisitTest, { vet_visit_id: string }>(testSource, petId),
    ]);

    return rows.map((row) => {
      return toVisit(
        row,
        tests.flatMap((test) => {
          return test.vet_visit_id === row.id ? [{ name: test.name, result: test.result }] : [];
        }),
      );
    });
  },
  create: async (record) => {
    const isRetry = await insertRow(table, record.id, record.petId, toValues(record));

    await saveOrderedRows(testSource, record, record.tests, isRetry ? null : []);
  },
  // 体重か通院日を変えると、つないだ体重の記録も、データベースが同じ値にする（private.sync_visit_weight）
  update: async (record, previous) => {
    await updateChangedRow(table, record.id, toValues(record), previous && toValues(previous));
    await saveOrderedRows(testSource, record, record.tests, previous && previous.tests);
  },
  // 検査の結果は、データベースが一緒に消す。体重の記録は残り、つながりだけが外れる
  remove: (recordId) => {
    return deleteRow(table, recordId);
  },
};
