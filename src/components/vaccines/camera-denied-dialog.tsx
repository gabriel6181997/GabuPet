import { useTranslation } from "react-i18next";
import { Linking } from "react-native";

import { ConfirmDialog } from "@/components/ui/confirm-dialog";

type CameraDeniedDialogProps = {
  isVisible: boolean;
  onClose: () => void;
};

/** カメラの許可がないとき。一度断られるとアプリからはもうお願いできないので、端末の設定へ案内する */
export const CameraDeniedDialog = (props: CameraDeniedDialogProps) => {
  const { t } = useTranslation();

  const handleConfirm = () => {
    props.onClose();
    void Linking.openSettings();
  };

  return (
    <ConfirmDialog
      body={t("vaccine.scan.cameraDeniedBody")}
      confirmLabel={t("dialog.openSettings")}
      icon="camera"
      isVisible={props.isVisible}
      title={t("vaccine.scan.cameraDeniedTitle")}
      onCancel={props.onClose}
      onConfirm={handleConfirm}
    />
  );
};
