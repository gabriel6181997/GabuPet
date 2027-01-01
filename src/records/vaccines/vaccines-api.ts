import { supabase } from "@/supabase/client";
import { deleteRow, fetchAllRows, insertRow, updateChangedRow } from "@/supabase/table-rows-api";
import { type DateString } from "@/utils/date";

import { type VaccineRecord } from "../models";
import { type VaccineType } from "../types";
import { type RecordTable } from "../use-server-collection";

type VaccineRow = {
  id: string;
  pet_id: string;
  vaccine_type: VaccineType;
  brand_name: string | null;
  administered_on: DateString;
  clinic_name: string | null;
  next_due_on: DateString | null;
  remind_enabled: boolean;
  certificate_path: string | null;
  notes: string | null;
};

const table = "vaccinations";

const toVaccine = (row: VaccineRow): VaccineRecord => {
  return {
    id: row.id,
    petId: row.pet_id,
    vaccineType: row.vaccine_type,
    brandName: row.brand_name,
    administeredOn: row.administered_on,
    clinicName: row.clinic_name,
    nextDueOn: row.next_due_on,
    isReminderEnabled: row.remind_enabled,
    certificatePath: row.certificate_path,
    notes: row.notes,
  };
};

const toValues = (record: VaccineRecord) => {
  return {
    vaccine_type: record.vaccineType,
    brand_name: record.brandName,
    administered_on: record.administeredOn,
    clinic_name: record.clinicName,
    next_due_on: record.nextDueOn,
    remind_enabled: record.isReminderEnabled,
    notes: record.notes,
  };
};

const toPhotoValues = (record: VaccineRecord) => {
  return { certificate_path: record.certificatePath };
};

export const vaccineTable: RecordTable<VaccineRecord> = {
  kind: "vaccines",
  fetchByPet: async (petId) => {
    const rows = await fetchAllRows((from, to) => {
      return supabase
        .from(table)
        .select(
          "id, pet_id, vaccine_type, brand_name, administered_on, clinic_name, next_due_on, remind_enabled, certificate_path, notes",
        )
        .eq("pet_id", petId)
        .order("created_at")
        .order("id")
        .range(from, to)
        .overrideTypes<VaccineRow[], { merge: false }>();
    });

    return rows.map(toVaccine);
  },
  create: (record) => {
    return insertRow(table, record.id, record.petId, { ...toValues(record), ...toPhotoValues(record) });
  },
  // 写真と入力欄は別々に保存する。一緒に送ると、入力欄を直しただけで、ほかの端末で差し替えた写真を前の場所に戻してしまう
  update: async (record, previous) => {
    await updateChangedRow(table, record.id, toValues(record), previous && toValues(previous));
    await updateChangedRow(table, record.id, toPhotoValues(record), previous && toPhotoValues(previous));
  },
  // 証明書の写真は、先に deleteAllCertificates で消しておく
  remove: (recordId) => {
    return deleteRow(table, recordId);
  },
};
