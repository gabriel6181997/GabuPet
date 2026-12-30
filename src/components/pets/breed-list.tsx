import { useState } from "react";
import { useTranslation } from "react-i18next";
import { FlatList, View } from "react-native";

import { BreedRow } from "@/components/pets/breed-row";
import { Paragraph } from "@/components/ui/paragraph";
import { TextField } from "@/components/ui/text-field";
import { useLanguage } from "@/i18n/language-provider";
import { type BreedCode, type BreedOption, getBreedLabel, getBreedOptions, normalizeForSearch } from "@/pets/breeds";
import { type Species } from "@/pets/pet";

type BreedListProps = {
  species: Species;
  value: BreedCode | null;
  onSelect: (breed: BreedCode) => void;
};

const getKey = (option: BreedOption) => {
  return option.code;
};

/** 名前で探せる、猫種・犬種の一覧 */
export const BreedList = (props: BreedListProps) => {
  const { t } = useTranslation();
  const { language } = useLanguage();
  const [query, setQuery] = useState("");
  const normalizedQuery = normalizeForSearch(query);

  const isMatched = (option: BreedOption) => {
    return normalizeForSearch(option.label).includes(normalizedQuery);
  };

  const toOption = (code: BreedCode): BreedOption => {
    return { code, label: getBreedLabel(t, props.species, code) };
  };

  const commonOptions = [toOption("mixed"), toOption("unknown")].filter(isMatched);
  const options = getBreedOptions(t, props.species, language).filter(isMatched);

  const handleQueryChange = (nextQuery: string) => {
    setQuery(nextQuery);
  };

  const renderRow = (option: BreedOption, index: number, count: number) => {
    return (
      <BreedRow
        key={option.code}
        isFirst={index === 0}
        isLast={index === count - 1}
        isSelected={option.code === props.value}
        option={option}
        onSelect={props.onSelect}
      />
    );
  };

  return (
    <View className="flex-1 gap-3.5">
      <TextField
        inputProps={{ autoCorrect: false, returnKeyType: "search" }}
        label={t("petForm.breedSearch")}
        placeholder={
          props.species === "cat" ? t("petForm.breedSearchPlaceholder") : t("petForm.breedSearchPlaceholderDog")
        }
        value={query}
        onChangeText={handleQueryChange}
      />
      <FlatList
        ListFooterComponent={
          <View className={`gap-2.5 pb-safe-offset-6 ${options.length > 0 ? "pt-3.5" : ""}`}>
            {/* 見つからなくても選べるように、「その他」はいつも出す */}
            {renderRow(toOption("other"), 0, 1)}
            <Paragraph text={t("petForm.breedNotFound")} variant="note" />
          </View>
        }
        ListHeaderComponent={
          commonOptions.length > 0 ? (
            <View className="pb-3.5">
              {commonOptions.map((option, index) => {
                return renderRow(option, index, commonOptions.length);
              })}
            </View>
          ) : undefined
        }
        className="flex-1"
        data={options}
        extraData={props.value}
        initialNumToRender={15}
        keyExtractor={getKey}
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled"
        nestedScrollEnabled
        renderItem={(info) => {
          return renderRow(info.item, info.index, options.length);
        }}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
};
