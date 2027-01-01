import { supabase } from "@/supabase/client";
import { sendRequest } from "@/supabase/table-rows-api";
import { type DateString } from "@/utils/date";

const table = "weights";

type VisitWeight = { visitId: string; petId: string; weightKg: number; measuredOn: DateString };

/** 通院メモの体重を、体重の記録にも入れる。もうつないであれば、同じ値に直す。1つの通院メモから2つできることはない */
export const saveVisitWeight = async (weight: VisitWeight) => {
  await sendRequest(
    supabase.from(table).upsert(
      {
        vet_visit_id: weight.visitId,
        pet_id: weight.petId,
        weight_kg: weight.weightKg,
        measured_on: weight.measuredOn,
      },
      { onConflict: "vet_visit_id" },
    ),
  );
};

/** 通院メモから作った体重の記録を消す。なければ何もしない */
export const deleteVisitWeight = async (visitId: string) => {
  await sendRequest(supabase.from(table).delete().eq("vet_visit_id", visitId));
};
