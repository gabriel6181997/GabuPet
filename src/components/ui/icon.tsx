import { type ReactNode } from "react";
import Svg, { Circle, Path, Rect } from "react-native-svg";
import { withUniwind } from "uniwind";

// デザインカンプの線のアイコン。どれも 24×24 で描かれている
const shapes = {
  home: <Path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z" />,
  records: (
    <>
      <Rect x={5} y={3} width={14} height={18} rx={2} />
      <Path d="M9 8h6M9 12h6M9 16h4" />
    </>
  ),
  vetNote: (
    <>
      <Path d="M4 4h11l5 5v11H4z" />
      <Path d="M15 4v5h5M8 13h8M8 17h5" />
    </>
  ),
  settings: (
    <>
      <Circle cx={12} cy={12} r={3} />
      <Path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" />
    </>
  ),
  plus: <Path d="M12 5v14M5 12h14" />,
  minus: <Path d="M5 12h14" />,
  check: <Path d="M20 6 9 17l-5-5" />,
  circle: <Circle cx={12} cy={12} r={8} />,
  square: <Rect x={4} y={4} width={16} height={16} rx={4} />,
  triangle: <Path d="M12 5 20 19H4z" />,
  close: <Path d="M18 6 6 18M6 6l12 12" />,
  chevronLeft: <Path d="m15 18-6-6 6-6" />,
  chevronRight: <Path d="m9 18 6-6-6-6" />,
  chevronDown: <Path d="m6 9 6 6 6-6" />,
  calendar: (
    <>
      <Rect x={3} y={4} width={18} height={18} rx={3} />
      <Path d="M16 2v4M8 2v4M3 10h18" />
    </>
  ),
  clock: (
    <>
      <Circle cx={12} cy={12} r={9} />
      <Path d="M12 7v5l3 2" />
    </>
  ),
  trash: <Path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />,
  info: (
    <>
      <Circle cx={12} cy={12} r={9} />
      <Path d="M12 11v5M12 7.5h.01" />
    </>
  ),
  question: (
    <>
      <Circle cx={12} cy={12} r={9} />
      <Path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01" />
    </>
  ),
  alert: (
    <>
      <Circle cx={12} cy={12} r={9} />
      <Path d="M12 7.5v5M12 16h.01" />
    </>
  ),
  vaccine: (
    <Path d="m18 2 4 4M17 7l3-3M19 9 8.7 19.3a1 1 0 0 1-1.4 0l-2.6-2.6a1 1 0 0 1 0-1.4L15 5M9 11l4 4M5 19l-3 3M14 4l6 6" />
  ),
  medicine: <Path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7ZM8.5 8.5l7 7" />,
  weight: (
    <>
      <Rect x={3} y={3} width={18} height={18} rx={4} />
      <Path d="M8 9a4 4 0 0 1 8 0M12 9l1.5-2" />
    </>
  ),
  scissors: (
    <>
      <Circle cx={6} cy={6} r={3} />
      <Circle cx={6} cy={18} r={3} />
      <Path d="M20 4 8.12 15.88M14.47 14.48 20 20M8.12 8.12 12 12" />
    </>
  ),
  paw: (
    <>
      <Circle cx={5} cy={12} r={1.9} />
      <Circle cx={9.2} cy={8.5} r={1.9} />
      <Circle cx={14.8} cy={8.5} r={1.9} />
      <Circle cx={19} cy={12} r={1.9} />
      <Path d="M12 13.5c-2.8 0-4.8 2.7-4.8 4.7 0 1.5 1.2 2.3 2.5 2.3.9 0 1.5-.5 2.3-.5s1.4.5 2.3.5c1.3 0 2.5-.8 2.5-2.3 0-2-2-4.7-4.8-4.7z" />
      <Path d="M3.6 8.6 3.2 7M8.6 4.8 8.6 3.2M15.4 4.8l0-1.6M20.4 8.6l.4-1.6" />
    </>
  ),
  stethoscope: (
    <>
      <Path d="M5 3v6a5 5 0 0 0 10 0V3M10 14v2a5 5 0 0 0 10 0v-3" />
      <Circle cx={20} cy={11} r={2} />
    </>
  ),
  camera: (
    <>
      <Path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3z" />
      <Circle cx={12} cy={13} r={3} />
    </>
  ),
  search: (
    <>
      <Circle cx={11} cy={11} r={8} />
      <Path d="m21 21-4.3-4.3" />
    </>
  ),
  // 文字の書かれた紙。記録のアイコン（records）とは別の形
  document: (
    <>
      <Path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <Path d="M14 2v6h6M9 13h6M9 17h6" />
    </>
  ),
  ear: (
    <>
      <Path d="M6 8.5a6.5 6.5 0 1 1 13 0c0 6-6 6-6 10a3.5 3.5 0 1 1-7 0" />
      <Path d="M15 8.5a2.5 2.5 0 0 0-5 0v1a2 2 0 1 1 0 4" />
    </>
  ),
  tooth: (
    <Path d="M7.5 3C5 3 4 5 4 7c0 3 1.2 5 2 8 .7 2.7 1 6 3 6 1.6 0 1.5-4.5 3-4.5s1.4 4.5 3 4.5c2 0 2.3-3.3 3-6 .8-3 2-5 2-8 0-2-1-4-3.5-4-2 0-3 1-4.5 1S9.5 3 7.5 3z" />
  ),
  user: (
    <>
      <Circle cx={12} cy={8} r={4} />
      <Path d="M4 21a8 8 0 0 1 16 0" />
    </>
  ),
  globe: (
    <>
      <Circle cx={12} cy={12} r={9} />
      <Path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z" />
    </>
  ),
  lock: (
    <>
      <Rect x={4} y={11} width={16} height={10} rx={2} />
      <Path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </>
  ),
  mail: (
    <>
      <Rect x={2} y={4} width={20} height={16} rx={3} />
      <Path d="m22 7-10 6L2 7" />
    </>
  ),
  cloud: <Path d="M17.5 19H9a7 7 0 1 1 6.7-9h1.8a4.5 4.5 0 1 1 0 9Z" />,
  signOut: <Path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />,
  bell: <Path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.94 1.94 0 0 0 3.4 0" />,
  bellOff: <Path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.94 1.94 0 0 0 3.4 0M3 3l18 18" />,
  eye: (
    <>
      <Path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
      <Circle cx={12} cy={12} r={3} />
    </>
  ),
  eyeOff: (
    <>
      <Path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zM3 3l18 18" />
      <Circle cx={12} cy={12} r={3} />
    </>
  ),
} satisfies Record<string, ReactNode>;

export type IconName = keyof typeof shapes;

type IconProps = {
  name: IconName;
  size?: number;
  color?: string;
};

const BaseIcon = (props: IconProps) => {
  return (
    <Svg
      width={props.size ?? 24}
      height={props.size ?? 24}
      viewBox="0 0 24 24"
      fill="none"
      stroke={props.color}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {shapes[props.name]}
    </Svg>
  );
};

/** 色は colorClassName="accent-primary" のように accent-* のクラスで選ぶ */
export const Icon = withUniwind(BaseIcon);
