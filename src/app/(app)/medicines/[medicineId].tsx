import { useLocalSearchParams } from "expo-router";
import { useTranslation } from "react-i18next";

import { PreventiveForm } from "@/components/medicines/preventive-form";
import { TreatmentForm } from "@/components/medicines/treatment-form";
import { RecordsGate } from "@/components/records/records-gate";
import { NotFound } from "@/components/ui/not-found";
import { type PreventiveFormValues, toPreventive, toPreventiveForm } from "@/records/medicines/preventive-form-schema";
import { toTreatment, toTreatmentForm, type TreatmentFormValues } from "@/records/medicines/treatment-form-schema";
import { useRecords } from "@/records/records-provider";
import { useRecordEditor } from "@/records/use-record-editor";

/** 予防薬と治療薬は ID が重ならないので、見つかったほうの編集を出す */
const EditMedicineScreen = () => {
  const { t } = useTranslation();
  const { medicineId } = useLocalSearchParams<{ medicineId: string }>();
  const { preventives, treatments } = useRecords();
  const preventiveEditor = useRecordEditor(preventives, medicineId, {
    pathname: "/medicines",
    params: { tab: "preventive" },
  });
  const treatmentEditor = useRecordEditor(treatments, medicineId, {
    pathname: "/medicines",
    params: { tab: "treatment" },
  });
  const preventive = preventiveEditor.openedRecord;
  const treatment = treatmentEditor.openedRecord;

  if (preventive) {
    // 直せるのは、いちばん新しい「あげた日」だけ
    const olderDates = preventive.givenDates.slice(0, -1);

    const handleSave = (values: PreventiveFormValues) => {
      return preventiveEditor.saveRecord((base) => {
        return toPreventive(base, olderDates, values);
      });
    };

    const handleDelete = () => {
      return preventiveEditor.deleteRecord();
    };

    return (
      <PreventiveForm
        key={preventive.id}
        defaultValues={toPreventiveForm(preventive)}
        previousGivenOn={olderDates.at(-1) ?? null}
        title={t("medicine.editPreventive")}
        onDelete={handleDelete}
        onSave={handleSave}
      />
    );
  }

  if (treatment) {
    const handleSave = (values: TreatmentFormValues) => {
      return treatmentEditor.saveRecord((base) => {
        return toTreatment(base, values);
      });
    };

    const handleDelete = () => {
      return treatmentEditor.deleteRecord();
    };

    return (
      <TreatmentForm
        key={treatment.id}
        defaultValues={toTreatmentForm(treatment)}
        title={t("medicine.editTreatment")}
        onDelete={handleDelete}
        onSave={handleSave}
      />
    );
  }

  return (
    <RecordsGate kinds={["preventives", "treatments"]} screenTitle={t("medicine.title")}>
      <NotFound />
    </RecordsGate>
  );
};

export default EditMedicineScreen;
