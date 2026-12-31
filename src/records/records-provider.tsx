import { createContext, type PropsWithChildren, use } from "react";

import {
  type AllRecords,
  type ConditionLog,
  type GroomingRecord,
  type Preventive,
  type Treatment,
  type VaccineRecord,
  type VetNote,
  type VetVisit,
  type WeightRecord,
} from "./models";
import { type RecordCollection, useRecordCollection } from "./use-record-collection";

type RecordsContextValue = {
  weights: RecordCollection<WeightRecord>;
  groomings: RecordCollection<GroomingRecord>;
  preventives: RecordCollection<Preventive>;
  treatments: RecordCollection<Treatment>;
  vaccines: RecordCollection<VaccineRecord>;
  vetNotes: RecordCollection<VetNote>;
  conditions: RecordCollection<ConditionLog>;
  vetVisits: RecordCollection<VetVisit>;
  setRecords: (records: AllRecords) => void;
  removePetRecords: (petId: string) => void;
};

const RecordsContext = createContext<RecordsContextValue | null>(null);

/** ペットの記録を持つ。Supabase につなぐまでの仮の状態で、アプリを開き直すと消える */
export const RecordsProvider = (props: PropsWithChildren) => {
  const weights = useRecordCollection<WeightRecord>();
  const groomings = useRecordCollection<GroomingRecord>();
  const preventives = useRecordCollection<Preventive>();
  const treatments = useRecordCollection<Treatment>();
  const vaccines = useRecordCollection<VaccineRecord>();
  const vetNotes = useRecordCollection<VetNote>();
  const conditions = useRecordCollection<ConditionLog>();
  const vetVisits = useRecordCollection<VetVisit>();
  const collections = { weights, groomings, preventives, treatments, vaccines, vetNotes, conditions, vetVisits };

  const setRecords = (records: AllRecords) => {
    weights.replaceAll(records.weights);
    groomings.replaceAll(records.groomings);
    preventives.replaceAll(records.preventives);
    treatments.replaceAll(records.treatments);
    vaccines.replaceAll(records.vaccines);
    vetNotes.replaceAll(records.vetNotes);
    conditions.replaceAll(records.conditions);
    vetVisits.replaceAll(records.vetVisits);
  };

  const removePetRecords = (petId: string) => {
    for (const collection of Object.values(collections)) {
      collection.removeByPet(petId);
    }
  };

  return <RecordsContext value={{ ...collections, setRecords, removePetRecords }}>{props.children}</RecordsContext>;
};

export const useRecords = () => {
  const context = use(RecordsContext);

  if (!context) {
    throw new Error("useRecords は RecordsProvider の中で使ってください");
  }

  return context;
};
