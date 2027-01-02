import { supabase } from "@/supabase/client";
import { deleteRow, fetchAllRows, insertRow, updateChangedRow } from "@/supabase/table-rows-api";
import { type DateString } from "@/utils/date";

import { type GroomingRecord } from "../models";
import { type GroomingKind } from "../types";
import { type RecordTable } from "../use-server-collection";

type GroomingRow = {
  id: string;
  pet_id: string;
  kind: GroomingKind;
  done_on: DateString;
  next_due_on: DateString | null;
  remind_enabled: boolean;
  notes: string | null;
};

const table = "groomings";

const toGrooming = (row: GroomingRow): GroomingRecord => {
  return {
    id: row.id,
    petId: row.pet_id,
    kind: row.kind,
    doneOn: row.done_on,
    nextDueOn: row.next_due_on,
    isReminderEnabled: row.remind_enabled,
    notes: row.notes,
  };
};

const toValues = (record: GroomingRecord) => {
  return {
    kind: record.kind,
    done_on: record.doneOn,
    next_due_on: record.nextDueOn,
    remind_enabled: record.isReminderEnabled,
    notes: record.notes,
  };
};

export const groomingTable: RecordTable<GroomingRecord> = {
  kind: "groomings",
  fetchByPet: async (petId) => {
    const rows = await fetchAllRows((from, to) => {
      return supabase
        .from(table)
        .select("id, pet_id, kind, done_on, next_due_on, remind_enabled, notes")
        .eq("pet_id", petId)
        .order("created_at")
        .order("id")
        .range(from, to)
        .overrideTypes<GroomingRow[], { merge: false }>();
    });

    return rows.map(toGrooming);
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
