import { type PetRecords } from "@/records/types";
import { addDays, toDateString } from "@/utils/date";

// Supabase につなぐまでの見本データ。いつ開いてもデザインカンプと同じ「あと○日」になるように、今日から数える
const today = toDateString(new Date());

const emptyRecords: PetRecords = {
  upcoming: [],
  recent: [],
  summary: { vaccine: null, medicine: null, weight: null, grooming: null },
};

const sampleRecords: Record<string, PetRecords> = {
  "sample-cat": {
    upcoming: [
      {
        id: "treatment-1",
        type: "treatment",
        name: "抗生物質",
        dose: "1回1錠",
        slot: "morning",
        time: "08:00",
        dueOn: today,
      },
      {
        id: "preventive-1",
        type: "preventive",
        name: "フィラリア予防（チュアブル）",
        intervalMonths: 1,
        dueOn: addDays(today, 3),
      },
      { id: "vaccine-1", type: "vaccine", vaccineType: "combo_3", dueOn: addDays(today, 46) },
      { id: "grooming-1", type: "grooming", kind: "nail", lastDoneOn: addDays(today, -14), dueOn: today },
    ],
    recent: [
      { id: "weight-1", type: "weight", weightKg: 4.2, diffKg: 0.1, measuredOn: addDays(today, -8) },
      {
        id: "condition-1",
        type: "condition",
        notes: "また吐いた（毛玉まじり）",
        loggedOn: addDays(today, -6),
        vetNoteId: "1",
        mainConcern: "吐く回数が増えている",
      },
    ],
    summary: {
      vaccine: { lastOn: addDays(today, 46 - 365), nextDueOn: addDays(today, 46) },
      medicine: { preventiveCount: 2, treatmentCount: 1, treatmentEndOn: addDays(today, 4) },
      weight: { latestKg: 4.2, diffKg: 0.1 },
      grooming: [
        { kind: "nail", dueOn: today },
        { kind: "teeth", dueOn: addDays(today, 1) },
      ],
    },
  },
  "sample-dog": {
    upcoming: [
      {
        id: "preventive-2",
        type: "preventive",
        name: "フィラリア予防",
        intervalMonths: 1,
        dueOn: addDays(today, 5),
      },
      { id: "vaccine-2", type: "vaccine", vaccineType: "combo_6", dueOn: addDays(today, 64) },
      { id: "vaccine-3", type: "vaccine", vaccineType: "rabies", dueOn: addDays(today, 108) },
    ],
    recent: [{ id: "weight-2", type: "weight", weightKg: 8.6, diffKg: 0, measuredOn: addDays(today, -6) }],
    // お手入れは、0件のときの表示を確かめるために空にしている
    summary: {
      vaccine: { lastOn: addDays(today, 64 - 365), nextDueOn: addDays(today, 64) },
      medicine: { preventiveCount: 1, treatmentCount: 0, treatmentEndOn: null },
      weight: { latestKg: 8.6, diffKg: 0 },
      grooming: null,
    },
  },
};

export const getSampleRecords = (petId: string) => {
  return sampleRecords[petId] ?? emptyRecords;
};
