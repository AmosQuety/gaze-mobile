import { Platform } from 'react-native';

const tintColorLight = '#7d33f2';
const tintColorDark = '#cdb0ff';

export const Colors = {
  light: {
    text: '#111111',
    background: '#f8f5f2',
    tint: tintColorLight,
    mutedText: '#5d5d5d',
    line: '#e4ddd6',
    fieldLine: '#8b837b',
    error: '#b3261e',
    icon: '#6f6f6f',
    tabIconDefault: '#6f6f6f',
    tabIconSelected: tintColorLight,
  },
  dark: {
    text: '#f7f2eb',
    background: '#171412',
    tint: tintColorDark,
    icon: '#b7b0a9',
    tabIconDefault: '#b7b0a9',
    tabIconSelected: tintColorDark,
  },
};

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});
