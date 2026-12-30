import { ActivityIndicator, Pressable, Text } from "react-native";

import { Icon, type IconName } from "@/components/ui/icon";

type ButtonVariant = "primary" | "secondary" | "danger" | "dashed" | "text";

type ButtonProps = {
  label: string;
  onPress: () => void;
  /**
   * - primary：画面の中心になる操作（保存する など）
   * - secondary：キャンセルなど
   * - danger：削除など、元に戻せない操作
   * - dashed：新しく追加する
   * - text：下線つきの文字だけ
   */
  variant?: ButtonVariant;
  /** large は画面の下、medium はダイアログやカードの中で使う */
  size?: "large" | "medium";
  icon?: IconName;
  isDisabled?: boolean;
  /** 送信中。くるくるを出し、二重に押せないようにする */
  isLoading?: boolean;
  className?: string;
};

const variants = {
  primary: {
    container: "rounded-full bg-primary",
    label: "text-white",
    accent: "accent-white",
  },
  secondary: {
    container: "rounded-full border-[1.5px] border-border bg-surface",
    label: "text-foreground",
    accent: "accent-foreground",
  },
  danger: { container: "rounded-full bg-danger", label: "text-white", accent: "accent-white" },
  dashed: {
    container: "rounded-2xl border-[1.5px] border-dashed border-primary bg-surface",
    label: "text-primary",
    accent: "accent-primary",
  },
  text: { container: "", label: "text-foreground-sub underline", accent: "accent-foreground-sub" },
} as const satisfies Record<ButtonVariant, { container: string; label: string; accent: string }>;

const sizes = {
  large: { container: "min-h-13 px-5", label: "text-base" },
  medium: { container: "min-h-12 px-3", label: "text-[15px]" },
} as const;

export const Button = (props: ButtonProps) => {
  const variantName = props.variant ?? "primary";
  const variant = variants[variantName];
  const size =
    variantName === "text" ? { container: "min-h-11 px-3", label: "text-[13px]" } : sizes[props.size ?? "large"];
  // 影は、画面の下に置く大きなボタンだけにつける
  const shadow =
    variantName === "primary" && props.size !== "medium" ? "shadow-[0_4px_10px_rgba(209,105,90,0.25)]" : "";
  const isLoading = props.isLoading ?? false;
  const isDisabled = (props.isDisabled ?? false) || isLoading;

  return (
    <Pressable
      accessibilityLabel={props.label}
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: isLoading }}
      className={`flex-row items-center justify-center gap-1.5 py-2 active:opacity-80 disabled:opacity-50 ${variant.container} ${size.container} ${shadow} ${props.className ?? ""}`}
      disabled={isDisabled}
      onPress={props.onPress}
    >
      {isLoading ? (
        <ActivityIndicator colorClassName={variant.accent} />
      ) : (
        <>
          {props.icon && <Icon name={props.icon} size={20} colorClassName={variant.accent} />}
          <Text className={`shrink text-center font-rounded-bold ${variant.label} ${size.label}`}>{props.label}</Text>
        </>
      )}
    </Pressable>
  );
};
