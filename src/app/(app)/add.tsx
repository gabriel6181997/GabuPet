import { type Href, router } from "expo-router";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { AddRecordTile } from "@/components/records/add-record-tile";
import { Sheet } from "@/components/ui/sheet";
import { type RecordType } from "@/records/record-styles";

const tiles = [
  {
    type: "vaccine",
    titleKey: "addRecord.vaccine",
    descriptionKey: "addRecord.vaccineSub",
    href: "/vaccines/new",
  },
  {
    type: "medicine",
    titleKey: "addRecord.medicine",
    descriptionKey: "addRecord.medicineSub",
    href: "/medicines/new",
  },
  {
    type: "weight",
    titleKey: "addRecord.weight",
    descriptionKey: "addRecord.weightSub",
    href: "/weights/new",
  },
  {
    type: "vetNote",
    titleKey: "addRecord.vetNote",
    descriptionKey: "addRecord.vetNoteSub",
    href: "/vet-notes/new",
  },
  {
    type: "grooming",
    titleKey: "addRecord.grooming",
    descriptionKey: "addRecord.groomingSub",
    href: "/grooming/new",
  },
] as const satisfies { type: RecordType; titleKey: string; descriptionKey: string; href: Href }[];

const AddScreen = () => {
  const { t } = useTranslation();

  return (
    <Sheet title={t("addRecord.title")}>
      <View className="flex-row flex-wrap gap-3">
        {tiles.map((tile) => {
          // 記録し終えて戻るときに、シートへ戻らないようにする
          const handlePress = () => {
            router.replace(tile.href);
          };

          return (
            <AddRecordTile
              key={tile.type}
              description={t(tile.descriptionKey)}
              title={t(tile.titleKey)}
              type={tile.type}
              onPress={handlePress}
            />
          );
        })}
        {/* 5つ目が横いっぱいに広がらないように、最後の1マスを空ける */}
        <View className="w-[45%] grow" />
      </View>
    </Sheet>
  );
};

export default AddScreen;
