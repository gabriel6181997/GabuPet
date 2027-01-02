import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";

import { BulletList } from "@/components/legal/bullet-list";
import { Card } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";
import { Paragraph } from "@/components/ui/paragraph";
import { Screen } from "@/components/ui/screen";
import { ScreenHeader } from "@/components/ui/screen-header";
import { type LegalDocumentKind } from "@/legal/legal-document";
import { useLegalDocument } from "@/legal/use-legal-document";

type LegalScreenProps = {
  kind: LegalDocumentKind;
  title: string;
};

/** 利用規約（29）とプライバシーポリシー（30）に共通の画面 */
export const LegalScreen = (props: LegalScreenProps) => {
  const { t } = useTranslation();
  const legalDocument = useLegalDocument(props.kind);

  return (
    <Screen header={<ScreenHeader title={props.title} />}>
      <Text className="font-rounded-bold text-xs text-foreground-muted">{legalDocument.effectiveDate}</Text>
      {legalDocument.notice !== null && <Paragraph text={legalDocument.notice} variant="note" />}
      <View className="gap-2.5 rounded-[20px] bg-vaccine-soft px-4.5 py-4">
        <View className="flex-row items-center gap-1.5">
          <Icon name="check" size={18} colorClassName="accent-vaccine" />
          <Text accessibilityRole="header" className="font-rounded-black text-sm text-vaccine">
            {t("legal.summary")}
          </Text>
        </View>
        <BulletList items={legalDocument.summary} variant="summary" />
        <Text className="font-rounded-medium text-[11px] leading-[18px] text-vaccine">{t("legal.summaryNote")}</Text>
      </View>
      <Card className="gap-5.5 px-4.5 py-5">
        {legalDocument.sections.map((section) => {
          return (
            <View key={section.title} className="gap-2">
              <Text
                accessibilityRole="header"
                className="font-rounded-black text-[15px] leading-[23px] text-foreground"
              >
                {section.title}
              </Text>
              {section.blocks.map((block, index) => {
                return block.type === "list" ? (
                  <BulletList key={index} items={block.items} />
                ) : (
                  <Text key={index} className="font-rounded-medium text-[13px] leading-[23px] text-foreground">
                    {block.text}
                  </Text>
                );
              })}
            </View>
          );
        })}
      </Card>
      {legalDocument.closing !== null && (
        <Paragraph className="text-center" text={legalDocument.closing} variant="note" />
      )}
    </Screen>
  );
};
