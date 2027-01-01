import { createContext, type PropsWithChildren, use } from "react";

import { useSession } from "@/session/session-provider";

import { groomingTable } from "./groomings/groomings-api";
import { preventiveTable } from "./medicines/preventives-api";
import { treatmentTable } from "./medicines/treatments-api";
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
import { useServerCollection } from "./use-server-collection";
import { vaccineTable } from "./vaccines/vaccines-api";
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
 * ペットの記録を持つ。サーバーに保存するのは体重・お手入れ・お薬・ワクチンだけで、ほかはアプリを開き直すと消える仮の状態。
 * Supabase につなぐ種類は、useMemoryCollection を useServerCollection に替え、collections と setRecords から外す
 */
export const RecordsProvider = (props: PropsWithChildren) => {
  const { account } = useSession();
  const userId = account?.userId ?? null;
  const weights = useWeightCollection();
  const groomings = useServerCollection(groomingTable);
  const preventives = useServerCollection(preventiveTable);
  const treatments = useServerCollection(treatmentTable);
  const vaccines = useServerCollection(vaccineTable);
  const vetNotes = useMemoryCollection<VetNote>();
  const conditions = useMemoryCollection<ConditionLog>();
  const vetVisits = useMemoryCollection<VetVisit>();
  const collections = { weights, vetNotes, conditions, vetVisits };

  const setRecords = (records: AllRecords) => {
    weights.replaceAll(records.weights);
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

  return (
    <RecordsContext
      value={{ ...collections, groomings, preventives, treatments, vaccines, setRecords, removePetRecords }}
    >
      {props.children}
    </RecordsContext>
  );
};

export const useRecords = () => {
  const context = use(RecordsContext);

  if (!context) {
    throw new Error("useRecords は RecordsProvider の中で使ってください");
  }

  return context;
};
