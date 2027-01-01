import { type PropsWithChildren } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { ExpandableText } from "@/components/ui/expandable-text";
import { Icon } from "@/components/ui/icon";
import { SectionCard } from "@/components/vet-notes/section-card";

/** children は、質問の下に出すボタン */
type QuestionCardProps = PropsWithChildren<{ questions: readonly string[] }>;

/** 先生に聞きたいこと */
export const QuestionCard = (props: QuestionCardProps) => {
  const { t } = useTranslation();

  return (
    <SectionCard title={t("vetNote.questions")} tone="question">
      {props.questions.map((question, index) => {
        return (
          // 同じ文の質問が並ぶこともあるので、順番をキーにする
          <View key={index} className="flex-row items-start gap-2.5">
            <Icon name="square" size={20} colorClassName="accent-question" />
            <ExpandableText
              className="font-rounded-medium text-sm leading-[21px] text-foreground"
              containerClassName="flex-1"
              lines={3}
              text={question}
            />
          </View>
        );
      })}
      {props.children}
    </SectionCard>
  );
};
