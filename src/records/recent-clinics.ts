import { type AllRecords } from "./models";

const MAX_CLINICS = 5;

/** 前に入力した動物病院。ワクチンと通院メモから新しい順に集め、同じ名前は1つにまとめる */
export const getRecentClinics = (records: Pick<AllRecords, "vaccines" | "vetVisits">) => {
  const names = [
    ...records.vaccines.map((record) => {
      return { name: record.clinicName, usedOn: record.administeredOn };
    }),
    ...records.vetVisits.map((visit) => {
      return { name: visit.clinicName, usedOn: visit.visitedOn };
    }),
  ]
    .sort((a, b) => {
      return b.usedOn.localeCompare(a.usedOn);
    })
    .flatMap((clinic) => {
      return clinic.name === null ? [] : [clinic.name];
    });

  return [...new Set(names)].slice(0, MAX_CLINICS);
};
