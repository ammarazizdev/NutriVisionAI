import React, {memo} from 'react';
import Svg, {Circle, Path, Rect} from 'react-native-svg';
import {colors} from '../../theme';

/**
 * Minimal stroke icon set (24x24 grid, round caps/joins).
 * Kept in-house to avoid an icon-font dependency.
 */
const paths = {
  home: (
    <>
      <Path d="M4 10.5 12 4l8 6.5V19a1 1 0 0 1-1 1h-4.5v-5.5h-5V20H5a1 1 0 0 1-1-1v-8.5Z" />
    </>
  ),
  history: (
    <>
      <Path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />
    </>
  ),
  scan: (
    <>
      <Path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2" />
      <Circle cx="12" cy="12" r="3.5" />
    </>
  ),
  camera: (
    <>
      <Path d="M4 8.5A1.5 1.5 0 0 1 5.5 7h2.2l1.5-2h5.6l1.5 2h2.2A1.5 1.5 0 0 1 20 8.5V18a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18V8.5Z" />
      <Circle cx="12" cy="13" r="3.5" />
    </>
  ),
  chat: (
    <>
      <Path d="M20 12a8 8 0 0 1-11.6 7.1L4 20l.9-4.1A8 8 0 1 1 20 12Z" />
      <Path d="M8.5 12h.01M12 12h.01M15.5 12h.01" />
    </>
  ),
  user: (
    <>
      <Circle cx="12" cy="8" r="4" />
      <Path d="M4 20c1.5-3.5 4.4-5 8-5s6.5 1.5 8 5" />
    </>
  ),
  plus: <Path d="M12 5v14M5 12h14" />,
  back: <Path d="m15 5-7 7 7 7" />,
  chevronRight: <Path d="m9 5 7 7-7 7" />,
  close: <Path d="M6 6l12 12M18 6 6 18" />,
  check: <Path d="m5 12.5 4.5 4.5L19 7.5" />,
  flash: <Path d="M13 3 5 14h6l-1 7 8-11h-6l1-7Z" />,
  flashOff: (
    <>
      <Path d="M13 3 9.6 7.7M16.3 11.6 18 10h-5M11 14H5l2.3-3.2M10 21l2.3-3.2" />
      <Path d="M3 3l18 18" />
    </>
  ),
  gallery: (
    <>
      <Rect x="3.5" y="4.5" width="17" height="15" rx="2.5" />
      <Circle cx="9" cy="10" r="1.6" />
      <Path d="m20 16-4.5-4.5L7 20" />
    </>
  ),
  edit: <Path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4Z" />,
  bell: (
    <>
      <Path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15L6 16Z" />
      <Path d="M10 20.5a2.2 2.2 0 0 0 4 0" />
    </>
  ),
  settings: (
    <>
      <Circle cx="12" cy="12" r="3" />
      <Path d="M19 12a7 7 0 0 0-.1-1.2l2-1.5-2-3.4-2.3.9a7 7 0 0 0-2-1.2L14 3h-4l-.6 2.6a7 7 0 0 0-2 1.2l-2.3-.9-2 3.4 2 1.5a7 7 0 0 0 0 2.4l-2 1.5 2 3.4 2.3-.9a7 7 0 0 0 2 1.2L10 21h4l.6-2.6a7 7 0 0 0 2-1.2l2.3.9 2-3.4-2-1.5c.1-.4.1-.8.1-1.2Z" />
    </>
  ),
  logout: (
    <>
      <Path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4" />
      <Path d="M10 16l-4-4 4-4M6 12h10" />
    </>
  ),
  flame: (
    <Path d="M12 21c-3.9 0-7-2.8-7-6.6 0-3.1 2.2-5.4 3.8-7 .4 1.7 1.3 2.9 2.7 3.4-.4-3 .9-5.8 3.5-7.8.3 2.6 1.5 4.3 2.8 5.9 1.2 1.5 2.2 3.1 2.2 5.5 0 3.8-3.1 6.6-8 6.6Z" />
  ),
  info: (
    <>
      <Circle cx="12" cy="12" r="9" />
      <Path d="M12 11v5.5M12 7.6h.01" />
    </>
  ),
  send: <Path d="M4 12 20 4l-6 16-2.5-6.5L4 12Z" />,
  mail: (
    <>
      <Rect x="3" y="5" width="18" height="14" rx="2.5" />
      <Path d="m4 7 8 6 8-6" />
    </>
  ),
  lock: (
    <>
      <Rect x="5" y="10.5" width="14" height="10" rx="2.5" />
      <Path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" />
    </>
  ),
  eye: (
    <>
      <Path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
      <Circle cx="12" cy="12" r="3" />
    </>
  ),
  eyeOff: (
    <>
      <Path d="M10 5.7A9.7 9.7 0 0 1 12 5.5c6 0 9.5 6.5 9.5 6.5a17 17 0 0 1-2.6 3.4M6.4 6.9C3.9 8.6 2.5 12 2.5 12S6 18.5 12 18.5c1.6 0 3-.4 4.2-1.1" />
      <Path d="M3 3l18 18M9.9 9.9a3 3 0 0 0 4.2 4.2" />
    </>
  ),
  more: <Path d="M6 12h.01M12 12h.01M18 12h.01" />,
} as const;

export type IconName = keyof typeof paths;

export interface IconProps {
  name: IconName;
  size?: number;
  color?: string;
  strokeWidth?: number;
}

export const Icon = memo(function Icon({
  name,
  size = 24,
  color = colors.text,
  strokeWidth = 1.75,
}: IconProps) {
  const isDots = name === 'more';
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={isDots ? strokeWidth * 1.8 : strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round">
      {paths[name]}
    </Svg>
  );
});
