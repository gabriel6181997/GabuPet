import { useTranslation } from "react-i18next";

import { MenuList } from "@/components/ui/menu-list";
import { MenuRow } from "@/components/ui/menu-row";
import { useExactAlarm } from "@/notifications/use-exact-alarm";

/** お薬の時間ちょうどに知らせる許可をお願いする行。許可がまだの Android にだけ出す */
export const ExactAlarmRow = () => {
  const { t } = useTranslation();
  const { isMissing, openSettings } = useExactAlarm();

  if (!isMissing) {
    return null;
  }

  const handlePress = () => {
    openSettings();
  };

  return (
    <MenuList>
      <MenuRow
        description={t("notifications.exactAlarmLead")}
        icon="clock"
        title={t("notifications.exactAlarm")}
        tone="medicine"
        onPress={handlePress}
      />
    </MenuList>
  );
};
