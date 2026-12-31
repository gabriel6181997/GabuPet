import { type IconName } from "@/components/ui/icon";

import { type ConditionLevel } from "../types";

/** 元気・食欲の3段階の印と色。symbol は、文の中に入れるときに使う */
export const conditionStyles = {
  good: {
    icon: "circle",
    symbol: "○",
    background: "bg-vaccine-soft",
    border: "border-vaccine",
    text: "text-vaccine",
    accent: "accent-vaccine",
  },
  fair: {
    icon: "triangle",
    symbol: "△",
    background: "bg-weight-soft",
    border: "border-weight",
    text: "text-weight",
    accent: "accent-weight",
  },
  poor: {
    icon: "close",
    symbol: "✕",
    background: "bg-danger-soft",
    border: "border-danger",
    text: "text-danger",
    accent: "accent-danger",
  },
} as const satisfies Record<
  ConditionLevel,
  { icon: IconName; symbol: string; background: string; border: string; text: string; accent: string }
>;
