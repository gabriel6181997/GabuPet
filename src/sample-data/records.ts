import certificatePhoto from "@/assets/images/sample/certificate.png";
import { type AllRecords } from "@/records/models";
import { type RecentItem } from "@/records/types";
import { addDays, addMonths, toDateString } from "@/utils/date";

// Supabase につなぐまでの見本データ。いつ開いてもデザインカンプと同じ「あと○日」になるように、今日から数える
const today = toDateString(new Date());

const CAT_ID = "sample-cat";
const DOG_ID = "sample-dog";

/** [何日前か, 体重]。間隔がまちまちなので、グラフが日付どおりに並ぶかを確かめられる */
const catWeights = [
  [410, 3.6],
  [330, 3.7],
  [250, 3.8],
  [176, 3.9],
  [140, 4],
  [105, 4],
  [69, 4.1],
  [36, 4.1],
  [18, 4.1],
  [8, 4.2],
] as const;

const dogWeights = [
  [95, 8.4],
  [40, 8.6],
  [6, 8.6],
] as const;

export const sampleRecords: AllRecords = {
  weights: [
    ...catWeights.map(([daysAgo, weightKg], index) => {
      return {
        id: `weight-cat-${index}`,
        petId: CAT_ID,
        weightKg,
        measuredOn: addDays(today, -daysAgo),
        notes: null,
        vetNoteId: daysAgo === 18 ? "1" : null,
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
