import { supabase } from "@/supabase/client";
import { deleteRow, fetchAllRows, insertRow, updateChangedRow } from "@/supabase/table-rows-api";
import { toDateString } from "@/utils/date";
import { parseTimestamp } from "@/utils/time";

import { type VetNote } from "../models";
import { type RecordTable } from "../use-server-collection";
import { fetchOrderedRows, saveOrderedRows } from "./ordered-rows-api";

type VetNoteRow = { id: string; pet_id: string; main_concern: string; created_at: string };

type QuestionValues = { body: string };

const table = "vet_notes";

const questionSource = {
  table: "vet_note_questions",
  parentColumn: "vet_note_id",
  columns: ["body"],
} as const;

const toValues = (record: VetNote) => {
  return { main_concern: record.mainConcern };
};

const toQuestionValues = (record: VetNote): QuestionValues[] => {
  return record.questions.map((body) => {
    return { body };
  });
};

const fetchNotes = (petId: string) => {
  return fetchAllRows((from, to) => {
    return supabase
      .from(table)
      .select("id, pet_id, main_concern, created_at")
      .eq("pet_id", petId)
      .order("created_at")
      .order("id")
      .range(from, to)
      .overrideTypes<VetNoteRow[], { merge: false }>();
  });
};

export const vetNoteTable: RecordTable<VetNote> = {
  kind: "vetNotes",
  fetchByPet: async (petId) => {
    const [rows, questions] = await Promise.all([
      fetchNotes(petId),
      fetchOrderedRows<QuestionValues, { vet_note_id: string }>(questionSource, petId),
    ]);

    return rows.map((row) => {
      return {
        id: row.id,
        petId: row.pet_id,
        mainConcern: row.main_concern,
        questions: questions.flatMap((question) => {
          return question.vet_note_id === row.id ? [question.body] : [];
        }),
        createdOn: toDateString(parseTimestamp(row.created_at)),
      };
    });
  },
  create: async (record) => {
    const isRetry = await insertRow(table, record.id, record.petId, toValues(record));

    await saveOrderedRows(questionSource, record, toQuestionValues(record), isRetry ? null : []);
  },
  update: async (record, previous) => {
    await updateChangedRow(table, record.id, toValues(record), previous && toValues(previous));
    await saveOrderedRows(questionSource, record, toQuestionValues(record), previous && toQuestionValues(previous));
  },
  // 聞きたいこと・体調の記録・通院メモは、データベースが一緒に消す。体重の記録は残り、つながりだけが外れる
  remove: (recordId) => {
    return deleteRow(table, recordId);
  },
};
