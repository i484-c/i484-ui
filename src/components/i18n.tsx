import { createContext, useContext, useMemo } from "react";

export type I484Direction = "ltr" | "rtl" | "auto";
export type I484ResolvedDirection = "ltr" | "rtl";
export type I484Messages = Partial<Record<string, string>>;

export const I484_JA_MESSAGES = {
  close: "閉じる",
  cancel: "キャンセル",
  confirm: "確定",
  delete: "削除する",
  save: "保存する",
  clear: "クリア",
  search: "検索",
  searchPlaceholder: "キーワードで検索...",
  searchClear: "検索語をクリア",
  selectPlaceholder: "選択してください",
  selectAriaLabel: "選択",
  openSuggestions: "候補を開く",
  closeNotifications: "通知を閉じる",
  notifications: "通知一覧",
  noCommands: "一致するコマンドがありません",
  commandSearch: "コマンドを検索",
  commandSearchLabel: "コマンドを検索",
  commandPalette: "コマンドパレット",
  commandCandidates: "コマンド候補",
  commandMove: "移動",
  commandRun: "実行",
  commandClose: "閉じる",
  commandCountSuffix: "件",
  previousPage: "前のページ",
  nextPage: "次のページ",
  pagination: "ページネーション",
  previousCard: "前のカード",
  nextCard: "次のカード",
  themeBase: "土台",
  themeBaseAria: "土台テーマ",
  pigments: "和顔料",
  pigmentsAria: "和顔料24色",
  tint: "色寄せ",
  tintAria: "色寄せ濃度",
  darkMode: "ダーク",
  lightMode: "ライト",
  copy: "コピー",
  copied: "コピー済み",
  remove: "解除",
  required: "必須項目です",
  loading: "処理中...",
  done: "完了",
  todaysDate: "今日",
  selectDate: "日付を選択",
  selectTime: "時刻を選択",
  previousMonth: "前の月",
  nextMonth: "次の月",
  now: "現在",
  clearSelection: "選択を解除",
  empty: "該当する項目がありません",
  sortAscending: "昇順",
  sortDescending: "降順",
  sortBy: "並び替え",
  selectAll: "すべて選択",
  noData: "データがありません",
  stepOf: "ステップ {current} / {total}",
  ofTotal: "{current} / {total}",
  tintMinimal: "ミニマル",
  tintStandard: "スタンダード",
  tintDeep: "ディープ",
  tintRich: "色画用紙",
  tintFull: "フル",
  dropzoneTitle: "ファイルをドロップ、またはクリックして選択",
  dropzoneDescription: "PNG / JPG / WebP / MP4 などのローカル素材に対応",
  dropzoneBandLabel: "ファイル登録",
  removeFile: "{name} を削除",
  numberInput: "数値入力",
  decrement: "減らす",
  increment: "増やす",
  comboboxPlaceholder: "検索して選択...",
  comboboxEmpty: "該当する候補がありません",
  commandPlaceholder: "コマンドを検索...",
  recentCommands: "最近使用",
  pigmentPickerAria: "和顔料アクセント選択",
  customAccentValue: "カスタム {value}",
  selectCustomColor: "カスタム色を選択",
  customAccentInput: "カスタムアクセントカラー",
  themeBarAria: "i484 テーマ・和顔料コントロール",
  unsafeEmbed: "埋め込み URL が安全でないため表示できません",
  cameraStageWith: "カメラステージ: {label}",
  cameraStage: "カメラステージ",
  breadcrumb: "パンくずリスト",
  swatchStripAria: "和顔料パレット",
  progress: "進捗",
  sectionSwitch: "セクション切替",
  sliderValue: "値",
} as const;

export type I484MessageKey = keyof typeof I484_JA_MESSAGES;

export const I484_EN_MESSAGES: Record<I484MessageKey, string> = {
  close: "Close",
  cancel: "Cancel",
  confirm: "Confirm",
  delete: "Delete",
  save: "Save",
  clear: "Clear",
  search: "Search",
  searchPlaceholder: "Search keywords...",
  searchClear: "Clear search",
  selectPlaceholder: "Select an option",
  selectAriaLabel: "Select",
  openSuggestions: "Open suggestions",
  closeNotifications: "Dismiss notification",
  notifications: "Notifications",
  noCommands: "No matching commands",
  commandSearch: "Search commands",
  commandSearchLabel: "Search commands",
  commandPalette: "Command palette",
  commandCandidates: "Command suggestions",
  commandMove: "Move",
  commandRun: "Run",
  commandClose: "Close",
  commandCountSuffix: "items",
  previousPage: "Previous page",
  nextPage: "Next page",
  pagination: "Pagination",
  previousCard: "Previous card",
  nextCard: "Next card",
  themeBase: "Base",
  themeBaseAria: "Base theme",
  pigments: "Pigments",
  pigmentsAria: "24 Japanese matte pigments",
  tint: "Tint",
  tintAria: "Tint density",
  darkMode: "Dark",
  lightMode: "Light",
  copy: "Copy",
  copied: "Copied",
  remove: "Remove",
  required: "This field is required",
  loading: "Processing...",
  done: "Done",
  todaysDate: "Today",
  selectDate: "Select date",
  selectTime: "Select time",
  previousMonth: "Previous month",
  nextMonth: "Next month",
  now: "Now",
  clearSelection: "Clear selection",
  empty: "No matching items",
  sortAscending: "Ascending",
  sortDescending: "Descending",
  sortBy: "Sort by",
  selectAll: "Select all",
  noData: "No data",
  stepOf: "Step {current} of {total}",
  ofTotal: "{current} / {total}",
  tintMinimal: "Minimal",
  tintStandard: "Standard",
  tintDeep: "Deep",
  tintRich: "Colored paper",
  tintFull: "Full",
  dropzoneTitle: "Drop files here or click to select",
  dropzoneDescription: "Supports local assets such as PNG / JPG / WebP / MP4",
  dropzoneBandLabel: "Add files",
  removeFile: "Remove {name}",
  numberInput: "Number input",
  decrement: "Decrease",
  increment: "Increase",
  comboboxPlaceholder: "Search and select...",
  comboboxEmpty: "No matching options",
  commandPlaceholder: "Search commands...",
  recentCommands: "Recently used",
  pigmentPickerAria: "Japanese matte pigment accent picker",
  customAccentValue: "Custom {value}",
  selectCustomColor: "Choose a custom color",
  customAccentInput: "Custom accent color",
  themeBarAria: "Theme and pigment controls",
  unsafeEmbed: "Cannot display: the embed URL is not safe",
  cameraStageWith: "Camera stage: {label}",
  cameraStage: "Camera stage",
  breadcrumb: "Breadcrumb",
  swatchStripAria: "Japanese matte pigment palette",
  progress: "Progress",
  sectionSwitch: "Section switcher",
  sliderValue: "Value",
};

const LOCALE_MESSAGE_BASE: Record<string, I484Messages> = {
  ja: I484_JA_MESSAGES,
  en: I484_EN_MESSAGES,
};

const RTL_LOCALE_RE = /^(?:ar|arc|ckb|dv|fa|he|ks|ps|sd|ug|ur|yi)(?:[-_]|$)/iu;

export function resolveI484Direction(locale: string, dir?: I484Direction): I484ResolvedDirection {
  if (dir === "ltr" || dir === "rtl") {
    return dir;
  }
  return RTL_LOCALE_RE.test(locale) ? "rtl" : "ltr";
}

function interpolate(template: string, vars?: Record<string, string | number>): string {
  if (!vars) {
    return template;
  }
  return template.replace(/\{(\w+)\}/gu, (match, key: string) => {
    const value = vars[key];
    return value === undefined ? match : String(value);
  });
}

function intlLocale(locale: string): string {
  return locale || "ja";
}

export interface I484I18nValue {
  dir: I484ResolvedDirection;
  formatDate: (value: Date | number | string, options?: Intl.DateTimeFormatOptions) => string;
  formatNumber: (value: number, options?: Intl.NumberFormatOptions) => string;
  locale: string;
  t: (key: string, fallback?: string, vars?: Record<string, string | number>) => string;
}

export function createI484I18n(
  locale = "ja",
  dir?: I484Direction,
  messages?: I484Messages,
): I484I18nValue {
  const base = LOCALE_MESSAGE_BASE[locale] ?? LOCALE_MESSAGE_BASE[locale.split("-")[0] ?? ""];
  const t: I484I18nValue["t"] = (key, fallback, vars) => {
    const template =
      messages?.[key] ?? base?.[key] ?? I484_JA_MESSAGES[key as I484MessageKey] ?? fallback ?? key;
    return interpolate(template, vars);
  };
  return {
    locale,
    dir: resolveI484Direction(locale, dir),
    t,
    formatNumber: (value, options) => {
      try {
        return new Intl.NumberFormat(intlLocale(locale), options).format(value);
      } catch {
        return String(value);
      }
    },
    formatDate: (value, options) => {
      const date = value instanceof Date ? value : new Date(value);
      if (Number.isNaN(date.getTime())) {
        return "";
      }
      try {
        return new Intl.DateTimeFormat(
          intlLocale(locale),
          options ?? { year: "numeric", month: "long", day: "numeric" },
        ).format(date);
      } catch {
        return date.toISOString().slice(0, 10);
      }
    },
  };
}

export const I484I18nContext = createContext<I484I18nValue | null>(null);

const FALLBACK_I18N = createI484I18n("ja");

/** Access locale, direction, message lookup and Intl formatters (safe outside I484Provider). */
export function useI484I18n(): I484I18nValue {
  return useContext(I484I18nContext) ?? FALLBACK_I18N;
}

/** Shorthand translator: `t("close", "閉じる", { count })`. */
export function useI484T(): I484I18nValue["t"] {
  return useI484I18n().t;
}

export function useI484Direction(): I484ResolvedDirection {
  return useI484I18n().dir;
}

export function useI484Locale(): string {
  return useI484I18n().locale;
}

/** Build a memoised i18n value for the root provider. */
export function useI484I18nValue(
  locale: string,
  dir: I484Direction | undefined,
  messages: I484Messages | undefined,
): I484I18nValue {
  return useMemo(() => createI484I18n(locale, dir, messages), [locale, dir, messages]);
}
