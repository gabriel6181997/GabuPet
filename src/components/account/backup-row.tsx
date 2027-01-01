import { useTranslation } from "react-i18next";

import { Icon } from "@/components/ui/icon";
import { MenuRow } from "@/components/ui/menu-row";
import { useToday } from "@/hooks/use-today";
import { useFormatters } from "@/i18n/use-formatters";
import { useLastSavedAt } from "@/session/use-last-saved-at";
import { toDateString } from "@/utils/date";
import { toTimeString } from "@/utils/time";

/** データの自動保存と、最後に保存した日時 */
export const BackupRow = () => {
  const { t } = useTranslation();
  const { formatRecentDateTime, formatTime } = useFormatters();
  const today = useToday();
  const lastSavedAt = useLastSavedAt();

  const getDescription = () => {
    if (lastSavedAt === null) {
      return undefined;
    }

    return toDateString(lastSavedAt) === today
      ? t("account.lastBackupToday", { time: formatTime(toTimeString(lastSavedAt)) })
      : t("account.lastBackup", { datetime: formatRecentDateTime(lastSavedAt, today) });
  };

  return (
    <MenuRow
      description={getDescription()}
      icon="cloud"
      title={t("account.autoBackup")}
      tone="green"
      trailing={<Icon name="check" size={20} colorClassName="accent-vaccine" />}
    />
  );
};
