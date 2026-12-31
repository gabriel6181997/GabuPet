import { type Control, useController } from "react-hook-form";
import { View } from "react-native";

import { TimeField } from "@/components/ui/time-field";
import { type TreatmentFormInput, type TreatmentFormValues } from "@/records/medicines/treatment-form-schema";
import { useMedicineLabels } from "@/records/medicines/use-medicine-labels";
import { type TreatmentSlot } from "@/records/types";

type TreatmentTimesProps = {
  control: Control<TreatmentFormInput, unknown, TreatmentFormValues>;
  /** 選んでいるタイミング */
  slots: readonly TreatmentSlot[];
};

/** 選んだタイミングごとの時刻。2つずつ並べる */
export const TreatmentTimes = (props: TreatmentTimesProps) => {
  const { getSlotTimeLabel } = useMedicineLabels();
  const { field } = useController({ control: props.control, name: "times" });

  if (props.slots.length === 0) {
    return null;
  }

  return (
    <View className="flex-row flex-wrap gap-3">
      {props.slots.map((slot) => {
        const handleChange = (time: string) => {
          field.onChange({ ...field.value, [slot]: time });
        };

        return (
          <TimeField
            key={slot}
            className="w-[45%] grow"
            label={getSlotTimeLabel(slot)}
            value={field.value[slot]}
            onChange={handleChange}
          />
        );
      })}
    </View>
  );
};
