import { zodResolver } from "@hookform/resolvers/zod";
import { type ReactNode } from "react";
import { useForm, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { FormDateField } from "@/components/form/form-date-field";
import { FormTextField } from "@/components/form/form-text-field";
import { FormToggleRow } from "@/components/form/form-toggle-row";
import { ClinicField } from "@/components/records/clinic-field";
import { RecordFormScreen } from "@/components/records/record-form-screen";
import { VaccinePetBar } from "@/components/vaccines/vaccine-pet-bar";
import { VaccineTypeFields } from "@/components/vaccines/vaccine-type-fields";
import { useToday } from "@/hooks/use-today";
import { useReminderTimeText } from "@/notifications/use-reminder-time-text";
import { useSelectedPet } from "@/pets/pet-provider";
import { type CertificateReading } from "@/records/vaccines/read-certificate";
import {
  type VaccineFormInput,
  vaccineFormSchema,
  type VaccineFormValues,
} from "@/records/vaccines/vaccine-form-schema";
import { getCombinationCount } from "@/records/vaccines/vaccine-types";
import { type DeleteErrorKey, type SaveErrorKey } from "@/supabase/request-error";
import { addDays } from "@/utils/date";
import { submitForm } from "@/utils/submit-form";

type VaccineFormProps = {
  title: string;
  defaultValues: VaccineFormInput;
  /** 入力欄の上に出すもの（証明書を撮る枠など） */
  header?: ReactNode;
  /** 証明書の写真の欄 */
  photoField?: ReactNode;
  /** 読み取り結果の確認のときに渡す。読み取った欄に「読み取り」の印をつける */
  reading?: CertificateReading | null;
  submitLabel?: string;
  footer?: ReactNode;
  onSave: (values: VaccineFormValues) => Promise<SaveErrorKey | null>;
  onDelete?: () => Promise<DeleteErrorKey | null>;
};

/** ワクチンの記録（12）・読み取り結果の確認（12c）・編集（13） */
export const VaccineForm = (props: VaccineFormProps) => {
  const { t } = useTranslation();
  const reminderTime = useReminderTimeText();
  const today = useToday();
  const pet = useSelectedPet();
  const form = useForm({
    resolver: zodResolver(vaccineFormSchema),
    defaultValues: props.defaultValues,
    mode: "onTouched",
  });
  const control = form.control;
  const administeredOn = useWatch({ control, name: "administeredOn" });
  const reading = props.reading;
  const isScan = reading !== undefined;

  const getBadge = (key: keyof CertificateReading) => {
    return reading && reading[key] !== null ? t("vaccine.scan.scanned") : undefined;
  };

  const getTypeHint = () => {
    if (!reading?.brandName || !reading.vaccineType || reading.vaccineType === "rabies") {
      return undefined;
    }

    return t("vaccine.scan.onCertificate", {
      name: reading.brandName,
      count: getCombinationCount(reading.vaccineType),
    });
  };

  const handleSubmit = () => {
    void submitForm(form, props.onSave);
  };

  // 狂犬病に変えると「何種混合か」の欄が消えるので、その欄のエラーも消す
  const handleGroupChange = () => {
    form.clearErrors("combination");
  };

  const clinicField = <ClinicField control={control} labelBadge={getBadge("clinicName")} name="clinicName" />;

  return (
    <RecordFormScreen
      footer={props.footer}
      control={control}
      submitLabel={props.submitLabel}
      title={props.title}
      onDelete={props.onDelete}
      onSubmit={handleSubmit}
    >
      <VaccinePetBar pet={pet} />
      {props.header}
      <VaccineTypeFields
        control={control}
        hint={getTypeHint()}
        labelBadge={getBadge("vaccineType")}
        species={pet.species}
        onGroupChange={handleGroupChange}
      />
      <FormTextField
        control={control}
        label={t("vaccine.brandOptional")}
        labelBadge={getBadge("brandName")}
        name="brandName"
        placeholder={t("vaccine.brandPlaceholder")}
      />
      <FormDateField
        control={control}
        deps={["nextDueOn"]}
        label={t("vaccine.dateGiven")}
        labelBadge={getBadge("administeredOn")}
        maximumDate={today}
        name="administeredOn"
      />
      {/* 読み取り結果では、証明書と見比べやすいように2つの日付を続けて出す */}
      {!isScan && clinicField}
      <FormDateField
        control={control}
        isOptional
        label={t("vaccine.nextDueDateOptional")}
        labelBadge={getBadge("nextDueOn")}
        minimumDate={addDays(administeredOn ?? today, 1)}
        name="nextDueOn"
      />
      {isScan && clinicField}
      <FormToggleRow
        control={control}
        description={t("vaccine.oneWeekBeforeAt", { time: reminderTime })}
        name="isReminderEnabled"
        title={t("vaccine.remindBefore")}
      />
      {props.photoField}
      {!isScan && (
        <FormTextField
          control={control}
          label={t("common.notesOptional")}
          name="notes"
          placeholder={t("vaccine.notesPlaceholder")}
        />
      )}
    </RecordFormScreen>
  );
};
