import { createContext, type PropsWithChildren, use } from "react";

import { useSession } from "@/session/session-provider";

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
import { removePetQueries } from "./record-queries";
import { type RecordCollection, useMemoryCollection } from "./use-record-collection";
import { useWeightCollection } from "./weights/use-weight-collection";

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

/**
 * ペットの記録を持つ。サーバーに保存するのは体重だけで、ほかはアプリを開き直すと消える仮の状態。
 * Supabase につなぐ種類は、useMemoryCollection を useServerCollection に替え、collections と setRecords から外す
 */
export const RecordsProvider = (props: PropsWithChildren) => {
  const { account } = useSession();
  const userId = account?.userId ?? null;
  const weights = useWeightCollection();
  const groomings = useMemoryCollection<GroomingRecord>();
  const preventives = useMemoryCollection<Preventive>();
  const treatments = useMemoryCollection<Treatment>();
  const vaccines = useMemoryCollection<VaccineRecord>();
  const vetNotes = useMemoryCollection<VetNote>();
  const conditions = useMemoryCollection<ConditionLog>();
  const vetVisits = useMemoryCollection<VetVisit>();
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

    if (userId !== null) {
      removePetQueries(userId, petId);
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
