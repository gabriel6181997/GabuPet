import { createContext, type PropsWithChildren, use } from "react";

import { useSession } from "@/session/session-provider";

import { groomingTable } from "./groomings/groomings-api";
import { preventiveTable } from "./medicines/preventives-api";
import { treatmentTable } from "./medicines/treatments-api";
import {
  type ConditionLog,
  type GroomingRecord,
  type Preventive,
  type Treatment,
  type VaccineRecord,
  type VetNote,
  type VetVisit,
  type WeightRecord,
} from "./models";
import { type RecordCollection } from "./record-collection";
import { removePetQueries } from "./record-queries";
import { useServerCollection } from "./use-server-collection";
import { vaccineTable } from "./vaccines/vaccines-api";
import { conditionTable } from "./vet-notes/conditions-api";
import { vetNoteTable } from "./vet-notes/vet-notes-api";
import { visitTable } from "./vet-notes/visits-api";
import { weightTable } from "./weights/weights-api";

type RecordsContextValue = {
  weights: RecordCollection<WeightRecord>;
  groomings: RecordCollection<GroomingRecord>;
  preventives: RecordCollection<Preventive>;
  treatments: RecordCollection<Treatment>;
  vaccines: RecordCollection<VaccineRecord>;
  vetNotes: RecordCollection<VetNote>;
  conditions: RecordCollection<ConditionLog>;
  vetVisits: RecordCollection<VetVisit>;
  removePetRecords: (petId: string) => void;
};

const RecordsContext = createContext<RecordsContextValue | null>(null);

/** ペットの記録を持つ。どれもサーバーに保存し、選んでいるペットの分だけを持つ */
export const RecordsProvider = (props: PropsWithChildren) => {
  const { account } = useSession();
  const userId = account?.userId ?? null;
  const weights = useServerCollection(weightTable);
  const groomings = useServerCollection(groomingTable);
  const preventives = useServerCollection(preventiveTable);
  const treatments = useServerCollection(treatmentTable);
  const vaccines = useServerCollection(vaccineTable);
  const vetNotes = useServerCollection(vetNoteTable);
  const conditions = useServerCollection(conditionTable);
  const vetVisits = useServerCollection(visitTable);

  const removePetRecords = (petId: string) => {
    if (userId !== null) {
      removePetQueries(userId, petId);
    }
  };

  return (
    <RecordsContext
      value={{
        weights,
        groomings,
        preventives,
        treatments,
        vaccines,
        vetNotes,
        conditions,
        vetVisits,
        removePetRecords,
      }}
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
