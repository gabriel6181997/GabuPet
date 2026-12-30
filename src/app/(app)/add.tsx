import { router } from "expo-router";

import { PlaceholderScreen } from "@/components/placeholder-screen";

const AddScreen = () => {
  return (
    <PlaceholderScreen
      number="07"
      title="記録を追加"
      isSheet
      actions={[
        {
          label: "ワクチン",
          onPress: () => {
            router.replace("/vaccines/new");
          },
        },
        {
          label: "お薬",
          onPress: () => {
            router.replace("/medicines/new");
          },
        },
        {
          label: "体重",
          onPress: () => {
            router.replace("/weights/new");
          },
        },
        {
          label: "カルテ",
          onPress: () => {
            router.replace("/vet-notes/new");
          },
        },
        {
          label: "お手入れ",
          onPress: () => {
            router.replace("/grooming/new");
          },
        },
      ]}
    />
  );
};

export default AddScreen;
