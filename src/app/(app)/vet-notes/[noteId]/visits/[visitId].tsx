import { useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { RecordsGate } from "@/components/records/records-gate";
import { NotFound } from "@/components/ui/not-found";
import { VisitForm } from "@/components/vet-notes/visit-form";
import { type VetNote, type VetVisit } from "@/records/models";
import { useRecords } from "@/records/records-provider";
import { useRecordEditor } from "@/records/use-record-editor";
import { useVetNote } from "@/records/vet-notes/use-vet-note";
import { useVisitWeight } from "@/records/vet-notes/use-visit-weight";
import { toVetVisit, toVisitForm, type VisitFormValues } from "@/records/vet-notes/visit-form-schema";
import { type DeleteErrorKey, type SaveErrorKey } from "@/supabase/request-error";

type EditVisitFormProps = {
  visit: VetVisit;
  note: VetNote;
  onSave: (values: VisitFormValues, wasAddedToWeights: boolean) => Promise<SaveErrorKey | null>;
  onDelete: () => Promise<DeleteErrorKey | null>;
};

const EditVisitForm = (props: EditVisitFormProps) => {
  const { t } = useTranslation();
  const { weights } = useRecords();
  // 保存すると体重を読み直すので、開いたときの状態を覚えておく
  const [defaultValues] = useState(() => {
    const hasLinkedWeight = weights.items.some((record) => {
      return record.vetVisitId === props.visit.id;
    });

    return toVisitForm(props.visit, hasLinkedWeight);
  });

  const handleSave = (values: VisitFormValues) => {
    return props.onSave(values, defaultValues.isAddedToWeights);
  };

  return (
    <VisitForm
      defaultValues={defaultValues}
      note={props.note}
      title={t("vetNote.visit.edit")}
      onDelete={props.onDelete}
      onSave={handleSave}
    />
  );
};

const EditVisitScreen = () => {
  const { t } = useTranslation();
  const { noteId, visitId } = useLocalSearchParams<{ noteId: string; visitId: string }>();
  const { vetVisits, weights } = useRecords();
  const { syncWeight } = useVisitWeight();
  const { detail } = useVetNote(noteId);
  const { openedRecord, saveRecord, deleteRecord } = useRecordEditor(vetVisits, visitId, {
    pathname: "/vet-notes/[noteId]",
    params: { noteId },
  });

  if (!detail || openedRecord?.vetNoteId !== noteId) {
    return (
      <RecordsGate kinds={["vetNotes", "vetVisits"]} screenTitle={t("vetNote.visit.edit")}>
        <NotFound />
      </RecordsGate>
    );
  }

  const handleSave = (values: VisitFormValues, wasAddedToWeights: boolean) => {
    return saveRecord(
      (base) => {
        return toVetVisit(base, values);
      },
      (visit) => {
        return syncWeight(visit, values.isAddedToWeights, wasAddedToWeights);
      },
    );
  };

  const handleDelete = async () => {
    const errorKey = await deleteRecord();

    // 測った体重は残り、つながりだけがサーバーで外れている
    if (errorKey === null) {
      weights.reload();
    }

    return errorKey;
  };

  // 「体重の記録にも追加」は、体重を読み終えてからでないと、オンかどうかわからない
  return (
    <RecordsGate kinds={["weights"]} screenTitle={t("vetNote.visit.edit")}>
      <EditVisitForm
        key={openedRecord.id}
        note={detail.note}
        visit={openedRecord}
        onDelete={handleDelete}
        onSave={handleSave}
      />
    </RecordsGate>
  );
};

export default EditVisitScreen;
