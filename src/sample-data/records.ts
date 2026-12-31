import certificatePhoto from "@/assets/images/sample/certificate.png";
import { type AllRecords } from "@/records/models";
import { type RecentItem } from "@/records/types";
import { addDays, addMonths, toDateString } from "@/utils/date";

// Supabase につなぐまでの見本データ。いつ開いてもデザインカンプと同じ「あと○日」になるように、今日から数える
const today = toDateString(new Date());

const CAT_ID = "sample-cat";
const DOG_ID = "sample-dog";

/** [測った日, 体重]。実際の記録。点が多いときのグラフを確かめるため、これだけは今日から数えず、本当の日付のままにしている */
const catWeights = [
  ["2024-04-13", 1.6],
  ["2024-05-19", 1.84],
  ["2024-05-25", 1.95],
  ["2024-05-27", 1.98],
  ["2024-05-28", 1.94],
  ["2024-05-30", 1.9],
  ["2024-06-06", 1.96],
  ["2024-06-20", 2.22],
  ["2024-06-28", 2.3],
  ["2024-07-04", 2.4],
  ["2024-07-09", 2.34],
  ["2024-07-17", 2.4],
  ["2024-07-20", 2.38],
  ["2024-08-10", 2.4],
  ["2024-08-21", 2.42],
  ["2024-08-31", 2.44],
  ["2024-09-06", 2.44],
  ["2024-09-21", 2.52],
  ["2024-09-30", 2.5],
  ["2024-10-18", 2.62],
  ["2024-10-31", 2.62],
  ["2024-11-09", 2.68],
  ["2024-11-12", 2.7],
  ["2024-11-21", 2.7],
  ["2024-12-03", 2.76],
  ["2024-12-17", 2.84],
  ["2024-12-29", 2.84],
  ["2025-01-11", 2.88],
  ["2025-01-23", 2.9],
  ["2025-02-08", 2.92],
  ["2025-02-15", 3],
  ["2025-03-01", 2.96],
  ["2025-03-09", 2.98],
  ["2025-03-23", 2.92],
  ["2025-04-05", 2.98],
  ["2025-04-19", 3],
  ["2025-05-03", 2.98],
  ["2025-05-14", 3],
  ["2025-05-28", 3.02],
  ["2025-06-04", 2.96],
  ["2025-06-18", 3.11],
  ["2025-07-02", 3],
  ["2025-07-15", 2.96],
  ["2025-07-19", 3],
  ["2025-07-29", 3.02],
  ["2025-08-11", 3.04],
  ["2025-08-25", 3.04],
  ["2025-09-09", 3.1],
  ["2025-09-25", 3.12],
  ["2025-10-09", 3.18],
  ["2025-10-15", 3.06],
  ["2025-10-25", 3.12],
  ["2025-11-10", 3.06],
  ["2025-11-25", 3.06],
  ["2025-12-10", 3.08],
  ["2025-12-27", 3.1],
  ["2026-01-08", 3.2],
  ["2026-01-21", 3.16],
  ["2026-02-05", 3.2],
  ["2026-02-26", 3.18],
  ["2026-03-13", 3.16],
  ["2026-04-05", 3.16],
  ["2026-05-06", 3],
  ["2026-06-27", 3.02],
  ["2026-07-12", 3.02],
  ["2026-07-26", 2.96],
  ["2026-08-10", 2.99],
  ["2026-08-25", 2.95],
  ["2026-09-12", 2.97],
  ["2026-09-27", 2.98],
  ["2026-10-16", 2.93],
  ["2026-10-30", 2.94],
  ["2026-11-29", 2.98],
] as const;

/** [何日前か, 体重] */
const dogWeights = [
  [95, 8.4],
  [40, 8.6],
  [6, 8.6],
] as const;

export const sampleRecords: AllRecords = {
  weights: [
    ...catWeights.map(([measuredOn, weightKg], index) => {
      return {
        id: `weight-cat-${index}`,
        petId: CAT_ID,
        weightKg,
        measuredOn,
        notes: null,
        // 通院メモから作った体重の見え方を確かめるために、1件だけ通院メモにつなぐ
        vetNoteId: measuredOn === "2026-10-30" ? "1" : null,
      };
    }),
    ...dogWeights.map(([daysAgo, weightKg], index) => {
      return {
        id: `weight-dog-${index}`,
        petId: DOG_ID,
        weightKg,
        measuredOn: addDays(today, -daysAgo),
        notes: null,
        vetNoteId: null,
      };
    }),
  ],
  // 猫の歯みがきと犬のお手入れは、0件のときの表示を確かめるために空にしている
  groomings: [
    {
      id: "grooming-nail",
      petId: CAT_ID,
      kind: "nail",
      doneOn: addDays(today, -14),
      nextDueOn: today,
      isReminderEnabled: true,
      notes: null,
    },
    {
      id: "grooming-ear",
      petId: CAT_ID,
      kind: "ear",
      doneOn: addDays(today, -27),
      nextDueOn: addDays(today, 4),
      isReminderEnabled: true,
      notes: null,
    },
  ],
  preventives: [
    {
      id: "preventive-cat-heartworm",
      petId: CAT_ID,
      category: "heartworm",
      name: "フィラリア予防（チュアブル）",
      intervalMonths: 1,
      season: null,
      isReminderEnabled: true,
      givenDates: [addMonths(addDays(today, 3), -2), addMonths(addDays(today, 3), -1)],
    },
    {
      id: "preventive-cat-flea",
      petId: CAT_ID,
      category: "flea_tick",
      name: "ノミ・ダニ予防（スポット剤）",
      intervalMonths: 1,
      season: null,
      isReminderEnabled: true,
      givenDates: [addMonths(today, -1), today],
    },
    {
      id: "preventive-dog-heartworm",
      petId: DOG_ID,
      category: "heartworm",
      name: "フィラリア予防",
      intervalMonths: 1,
      season: null,
      isReminderEnabled: true,
      givenDates: [addMonths(addDays(today, 5), -1)],
    },
  ],
  treatments: [
    {
      id: "treatment-cat-antibiotic",
      petId: CAT_ID,
      name: "抗生物質",
      dose: "1錠",
      schedules: [
        { slot: "morning", time: "08:00" },
        { slot: "evening", time: "20:00" },
      ],
      startOn: addDays(today, -6),
      endOn: addDays(today, 4),
      isReminderEnabled: true,
      notes: "ごはんに混ぜると飲みやすい",
      doses: [],
    },
    {
      id: "treatment-cat-stomach",
      petId: CAT_ID,
      name: "胃薬",
      dose: "半錠",
      schedules: [{ slot: "morning", time: "08:00" }],
      startOn: addDays(today, -149),
      endOn: addDays(today, -143),
      isReminderEnabled: true,
      notes: null,
      doses: [],
    },
  ],
  vaccines: [
    {
      id: "vaccine-cat-3",
      petId: CAT_ID,
      vaccineType: "combo_3",
      brandName: null,
      administeredOn: addMonths(addDays(today, 39), -36),
      clinicName: "さくら動物病院",
      nextDueOn: addMonths(addDays(today, 39), -24),
      isReminderEnabled: true,
      certificatePhoto: null,
      notes: null,
    },
    {
      id: "vaccine-cat-2",
      petId: CAT_ID,
      vaccineType: "combo_3",
      brandName: "フェリバック L-3",
      administeredOn: addMonths(addDays(today, 44), -24),
      clinicName: "さくら動物病院",
      nextDueOn: addMonths(addDays(today, 44), -12),
      isReminderEnabled: true,
      certificatePhoto,
      notes: null,
    },
    {
      id: "vaccine-cat-1",
      petId: CAT_ID,
      vaccineType: "combo_3",
      brandName: "フェリバック L-3",
      administeredOn: addMonths(addDays(today, 46), -12),
      clinicName: "さくら動物病院",
      nextDueOn: addDays(today, 46),
      isReminderEnabled: true,
      certificatePhoto,
      notes: "接種後は少し元気がなかったが翌日には回復",
    },
    {
      id: "vaccine-dog-4",
      petId: DOG_ID,
      vaccineType: "combo_6",
      brandName: null,
      administeredOn: addMonths(addDays(today, 67), -24),
      clinicName: "みなと動物病院",
      nextDueOn: addMonths(addDays(today, 67), -12),
      isReminderEnabled: true,
      certificatePhoto: null,
      notes: null,
    },
    {
      id: "vaccine-dog-3",
      petId: DOG_ID,
      vaccineType: "rabies",
      brandName: null,
      administeredOn: addMonths(addDays(today, 113), -24),
      clinicName: "みなと動物病院",
      nextDueOn: addMonths(addDays(today, 113), -12),
      isReminderEnabled: true,
      certificatePhoto: null,
      notes: null,
    },
    {
      id: "vaccine-dog-2",
      petId: DOG_ID,
      vaccineType: "combo_6",
      brandName: null,
      administeredOn: addMonths(addDays(today, 64), -12),
      clinicName: "みなと動物病院",
      nextDueOn: addDays(today, 64),
      isReminderEnabled: true,
      certificatePhoto,
      notes: null,
    },
    {
      id: "vaccine-dog-1",
      petId: DOG_ID,
      vaccineType: "rabies",
      brandName: null,
      administeredOn: addMonths(addDays(today, 108), -12),
      clinicName: "みなと動物病院",
      nextDueOn: addDays(today, 108),
      isReminderEnabled: true,
      certificatePhoto,
      notes: null,
    },
  ],
};

export const emptyRecords: AllRecords = {
  weights: [],
  groomings: [],
  preventives: [],
  treatments: [],
  vaccines: [],
};

/** 体調の記録はカルテの画面で作るので、それまでは見本の1件を出す */
export const getSampleConditions = (petId: string): RecentItem[] => {
  if (petId !== CAT_ID) {
    return [];
  }

  return [
    {
      id: "condition-1",
      type: "condition",
      notes: "また吐いた（毛玉まじり）",
      loggedOn: addDays(today, -6),
      vetNoteId: "1",
      mainConcern: "吐く回数が増えている",
    },
  ];
};
