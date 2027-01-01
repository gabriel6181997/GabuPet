import { type Control, useController, useFieldArray } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Pressable, Text, TextInput, type TextInputInstance, View } from "react-native";

import { Icon } from "@/components/ui/icon";
import { AddButton } from "@/components/vet-notes/add-button";
import { type VetNoteFormInput, type VetNoteFormValues } from "@/records/vet-notes/vet-note-form-schema";

type VetNoteControl = Control<VetNoteFormInput, unknown, VetNoteFormValues>;

type QuestionFieldProps = {
  control: VetNoteControl;
  index: number;
  /** 画面を開いたときに、カーソルを置いておくか */
  isAutoFocused: boolean;
  onRemove: () => void;
};

const QuestionField = (props: QuestionFieldProps) => {
  const { t } = useTranslation();
  const { field } = useController({ control: props.control, name: `questions.${props.index}.body` });

  // 欄を増やしたときに、すぐ書き始められるようにカーソルを移す
  const handleInputRef = (input: TextInputInstance | null) => {
    field.ref(input);
  };

  const handleChangeText = (text: string) => {
    field.onChange(text);
  };

  const handleBlur = () => {
    field.onBlur();
  };

  return (
    <View className="flex-row items-center rounded-[14px] border-[1.5px] border-border bg-surface">
      <TextInput
        ref={handleInputRef}
        autoFocus={props.isAutoFocused}
        accessibilityLabel={`${t("vetNote.questions")} ${props.index + 1}`}
        // 長い質問も読めるように、行が増えたら欄も高くする
        multiline
        className="field-sizing-content max-h-40 min-h-12 flex-1 resize-none py-3.5 pl-3.5 font-rounded-medium text-sm text-foreground outline-none"
        // 1つの欄に1つの質問を書くので、改行キーでは改行せずに閉じる
        submitBehavior="blurAndSubmit"
        value={field.value}
        onBlur={handleBlur}
        onChangeText={handleChangeText}
      />
      <Pressable
        accessibilityLabel={t("vetNote.removeQuestion")}
        accessibilityRole="button"
        className="size-11 items-center justify-center active:opacity-60"
        onPress={props.onRemove}
      >
        <Icon name="close" size={16} colorClassName="accent-foreground-muted" />
      </Pressable>
    </View>
  );
};

type QuestionFieldsProps = {
  control: VetNoteControl;
  /** 画面を開いたときにカーソルを置く欄の番号 */
  autoFocusIndex?: number;
};

/** 先生に聞きたいこと。いくつでも増やせる */
export const QuestionFields = (props: QuestionFieldsProps) => {
  const { t } = useTranslation();
  const { fields, append, remove } = useFieldArray({ control: props.control, name: "questions" });

  const handleAddPress = () => {
    append({ body: "" });
  };

  return (
    <View className="gap-2">
      <Text className="font-rounded-bold text-[13px] text-foreground-sub">{t("vetNote.questionsOptional")}</Text>
      {fields.map((item, index) => {
        const handleRemove = () => {
          remove(index);
        };

        return (
          <QuestionField
            key={item.id}
            control={props.control}
            index={index}
            isAutoFocused={index === props.autoFocusIndex}
            onRemove={handleRemove}
          />
        );
      })}
      <AddButton isDashed label={t("vetNote.addQuestion")} tone="question" onPress={handleAddPress} />
    </View>
  );
};
