import type { CSSProperties } from "react";
import { useState } from "react";

import { Calendar, DatePicker, TimePicker } from "../../../src/components/date-time.tsx";
import type { CatalogPage } from "../types.ts";
import { DemoCol } from "../ui.tsx";

const READOUT_STYLE: CSSProperties = {
  margin: 0,
  fontFamily: "var(--i484-font-mono)",
  fontSize: "0.75rem",
  color: "var(--i484-muted)",
};

const CURRENT_YEAR = new Date().getFullYear();

function formatJapaneseDate(date: Date | null): string {
  if (!date) {
    return "未選択";
  }
  return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`;
}

function isWeekend(date: Date): boolean {
  const day = date.getDay();
  return day === 0 || day === 6;
}

function CalendarDemo() {
  const year = CURRENT_YEAR;
  const [value, setValue] = useState<Date | null>(new Date(year, 5, 12));
  const [month, setMonth] = useState<Date>(new Date(year, 5, 1));
  return (
    <DemoCol style={{ width: "min(100%, 360px)" }}>
      <Calendar
        ariaLabel="配信日を選択"
        disabledDate={isWeekend}
        maxDate={new Date(year, 7, 31)}
        minDate={new Date(year, 5, 1)}
        month={month}
        onMonthChange={setMonth}
        onValueChange={setValue}
        value={value}
        weekStartsOn={1}
      />
      <output style={READOUT_STYLE}>選択日: {formatJapaneseDate(value)}</output>
    </DemoCol>
  );
}

function CalendarSundayDemo() {
  const year = CURRENT_YEAR;
  const [value, setValue] = useState<Date | null>(new Date(year, 6, 1));
  return (
    <DemoCol style={{ width: "min(100%, 360px)" }}>
      <Calendar
        ariaLabel="日曜始まりのカレンダー"
        defaultValue={new Date(year, 6, 1)}
        onValueChange={setValue}
        weekStartsOn={0}
      />
      <output style={READOUT_STYLE}>選択日: {formatJapaneseDate(value)}</output>
    </DemoCol>
  );
}

function DatePickerDemo() {
  const year = CURRENT_YEAR;
  const [value, setValue] = useState<Date | null>(null);
  return (
    <DemoCol style={{ width: "min(100%, 320px)" }}>
      <DatePicker
        ariaLabel="配送日を選択"
        clearable
        maxDate={new Date(year + 1, 11, 31)}
        minDate={new Date(year, 0, 1)}
        name="deliveryDate"
        onValueChange={setValue}
        placeholder="配送日を選択"
        value={value}
      />
      <output style={READOUT_STYLE}>選択日: {formatJapaneseDate(value)}</output>
    </DemoCol>
  );
}

function DatePickerPresetDemo() {
  const year = CURRENT_YEAR;
  const [value, setValue] = useState<Date | null>(new Date(year, 6, 1));
  return (
    <DemoCol style={{ width: "min(100%, 320px)" }}>
      <DatePicker
        ariaLabel="イベント日"
        clearable={false}
        defaultValue={new Date(year, 6, 1)}
        disabledDate={isWeekend}
        name="eventDate"
        onValueChange={setValue}
        placeholder="イベント日を選択"
      />
      <output style={READOUT_STYLE}>選択日: {formatJapaneseDate(value)}</output>
    </DemoCol>
  );
}

function TimePickerDemo() {
  const [value, setValue] = useState("09:30");
  return (
    <DemoCol style={{ width: "min(100%, 320px)" }}>
      <TimePicker
        ariaLabel="開始時刻"
        name="startTime"
        onValueChange={setValue}
        step={15}
        value={value}
      />
      <output style={READOUT_STYLE}>選択時刻: {value}</output>
    </DemoCol>
  );
}

function TimePickerSecondsDemo() {
  const [value, setValue] = useState("14:00:30");
  return (
    <DemoCol style={{ width: "min(100%, 360px)" }}>
      <TimePicker
        ariaLabel="記録時刻"
        name="recordedAt"
        onValueChange={setValue}
        showSeconds
        step={5}
        value={value}
      />
      <output style={READOUT_STYLE}>選択時刻: {value}</output>
    </DemoCol>
  );
}

export const dateTimePages: CatalogPage[] = [
  {
    slug: "calendar",
    title: "Calendar",
    subtitle: "カレンダー",
    group: "date-time",
    description:
      "ローカル時刻で月グリッドを描くアクセシブルなカレンダー。制御・非制御の選択日と表示月、曜日始まり、最小・最大日付、任意の無効日判定に対応します。",
    components: ["Calendar"],
    keywords: ["Calendar", "カレンダー", "日付", "月", "グリッド"],
    examples: [
      {
        id: "controlled",
        title: "制御された日付と月",
        description:
          "今年の 6〜8 月の平日だけ選択可能。土日と範囲外は無効になり、選択日を読み取り値で確認できます。",
        code: `const year = new Date().getFullYear();
const [value, setValue] = useState<Date | null>(new Date(year, 5, 12));
const [month, setMonth] = useState(new Date(year, 5, 1));

<Calendar
  ariaLabel="配信日を選択"
  disabledDate={(date) => date.getDay() === 0 || date.getDay() === 6}
  maxDate={new Date(year, 7, 31)}
  minDate={new Date(year, 5, 1)}
  month={month}
  onMonthChange={setMonth}
  onValueChange={setValue}
  value={value}
  weekStartsOn={1}
/>`,
        render: () => <CalendarDemo />,
      },
      {
        id: "sunday-start",
        title: "日曜始まりと初期値",
        description: "weekStartsOn={0} で日曜日を先頭にし、非制御の defaultValue で開始します。",
        code: `const year = new Date().getFullYear();

<Calendar
  ariaLabel="日曜始まりのカレンダー"
  defaultValue={new Date(year, 6, 1)}
  onValueChange={setValue}
  weekStartsOn={0}
/>`,
        render: () => <CalendarSundayDemo />,
      },
    ],
    props: [
      {
        name: "value",
        type: "Date | null",
        description: "制御された選択日。null は未選択、undefined は非制御。",
      },
      { name: "defaultValue", type: "Date | null", description: "非制御時の初期選択日。" },
      {
        name: "onValueChange",
        type: "(date: Date) => void",
        description: "日が選択されたときにローカル 0 時の Date で呼ばれます。",
      },
      {
        name: "month",
        type: "Date",
        description: "制御された表示月。指定時はその月を表示します。",
      },
      {
        name: "onMonthChange",
        type: "(month: Date) => void",
        description: "月移動や隣接月の日付選択で表示月が変わったときに呼ばれます。",
      },
      {
        name: "minDate",
        type: "Date",
        description: "選択可能な最も早い日（含む、ローカル時刻）。",
      },
      {
        name: "maxDate",
        type: "Date",
        description: "選択可能な最も遅い日（含む、ローカル時刻）。",
      },
      {
        name: "disabledDate",
        type: "(date: Date) => boolean",
        description: "true を返した日を無効にします。",
      },
      {
        name: "weekStartsOn",
        type: "0 | 1 | 2 | 3 | 4 | 5 | 6",
        defaultValue: "1",
        description: "週の先頭曜日。0 = 日曜 … 6 = 土曜、既定は月曜。",
      },
      {
        name: "ariaLabel",
        type: "string",
        defaultValue: "日付を選択",
        description: "月グリッドのアクセシブル名（i18n 既定値）。",
      },
      { name: "className", type: "string", description: "ルート要素に追加するクラス名。" },
    ],
    a11y: [
      '月グリッドは role="grid" で、曜日は columnheader、各日は gridcell 内のネイティブ button です。',
      "矢印キーで日・週、Home/End で週の端、PageUp/PageDown（Shift で年）で月移動し、Enter/Space で選択します。",
      '選択日は aria-selected、今日は aria-current="date" で示され、無効日は disabled になります。',
      '表示月の見出しは aria-live="polite" で更新され、前月・次月ボタンにも aria-label があります。',
    ],
    notes: [
      "日付計算はすべてローカル時刻の getter/setter で行い、UTC 変換による日付ずれを避けています。",
    ],
    related: ["date-picker", "time-picker"],
  },
  {
    slug: "date-picker",
    title: "DatePicker",
    subtitle: "日付ピッカー",
    group: "date-time",
    description:
      "日付表示のトリガーとポップオーバーのカレンダーを組み合わせた日付入力。制御・非制御の Date | null、範囲制限、無効日、クリア、YYYY-MM-DD の隠しフォーム値に対応します。",
    components: ["DatePicker"],
    keywords: ["DatePicker", "日付", "ピッカー", "カレンダー", "ポップオーバー"],
    examples: [
      {
        id: "controlled",
        title: "制御された日付とクリア",
        description:
          "今年の 1 月 1 日から翌年 12 月 31 日まで選択可能。選択後はクリアボタンで未選択に戻せます。",
        code: `const year = new Date().getFullYear();
const [value, setValue] = useState<Date | null>(null);

<DatePicker
  ariaLabel="配送日を選択"
  clearable
  maxDate={new Date(year + 1, 11, 31)}
  minDate={new Date(year, 0, 1)}
  name="deliveryDate"
  onValueChange={setValue}
  placeholder="配送日を選択"
  value={value}
/>`,
        render: () => <DatePickerDemo />,
      },
      {
        id: "weekends-disabled",
        title: "初期値と土日の無効化",
        description:
          "clearable={false} でクリアを隠し、今年の 7 月 1 日を初期値にして週末は選べないようにします。",
        code: `const year = new Date().getFullYear();

<DatePicker
  ariaLabel="イベント日"
  clearable={false}
  defaultValue={new Date(year, 6, 1)}
  disabledDate={(date) => date.getDay() === 0 || date.getDay() === 6}
  name="eventDate"
  placeholder="イベント日を選択"
/>`,
        render: () => <DatePickerPresetDemo />,
      },
    ],
    props: [
      {
        name: "value",
        type: "Date | null",
        description: "制御された選択日。null は未選択、undefined は非制御。",
      },
      { name: "defaultValue", type: "Date | null", description: "非制御時の初期選択日。" },
      {
        name: "onValueChange",
        type: "(date: Date | null) => void",
        description: "日付選択時は Date、クリア時は null で呼ばれます。",
      },
      {
        name: "placeholder",
        type: "string",
        defaultValue: "日付を選択",
        description: "未選択時にトリガーへ表示するテキスト（i18n 既定値）。",
      },
      { name: "minDate", type: "Date", description: "選択可能な最も早い日（含む）。" },
      { name: "maxDate", type: "Date", description: "選択可能な最も遅い日（含む）。" },
      {
        name: "disabledDate",
        type: "(date: Date) => boolean",
        description: "true を返した日を無効にします。",
      },
      { name: "disabled", type: "boolean", description: "トリガーとカレンダーを無効化します。" },
      {
        name: "clearable",
        type: "boolean",
        defaultValue: "true",
        description: "選択済みのときクリアボタンを表示します。",
      },
      {
        name: "ariaLabel",
        type: "string",
        description: "トリガーとポップアップのアクセシブル名。省略時は i18n の「日付を選択」。",
      },
      {
        name: "name",
        type: "string",
        description: "指定すると YYYY-MM-DD（ローカル時刻）の hidden input を描画します。",
      },
      { name: "className", type: "string", description: "ルート要素に追加するクラス名。" },
    ],
    a11y: [
      "トリガーはネイティブ button で、aria-label と disabled を持ちます。",
      "ポップアップはカレンダー公式のキーボード操作（矢印・Home/End・PageUp/Down・Enter/Space）をそのまま使えます。",
      "クリアボタンは「選択を解除」の aria-label を持ち、日付選択後はポップオーバーが閉じます。",
    ],
    related: ["calendar", "time-picker"],
  },
  {
    slug: "time-picker",
    title: "TimePicker",
    subtitle: "時刻ピッカー",
    group: "date-time",
    description:
      "24 時間制の時・分（必要に応じて秒）をネイティブの select で選ぶ時刻入力。HH:mm または HH:mm:ss の文字列、分ステップ、秒表示、隠しフォーム値に対応します。",
    components: ["TimePicker"],
    keywords: ["TimePicker", "時刻", "時間", "時計", "フォーム"],
    examples: [
      {
        id: "controlled",
        title: "15 分刻みの制御された時刻",
        description: "HH:mm 形式の文字列を状態で持ち、選択結果を読み取り値に表示します。",
        code: `const [value, setValue] = useState("09:30");

<TimePicker
  ariaLabel="開始時刻"
  name="startTime"
  onValueChange={setValue}
  step={15}
  value={value}
/>`,
        render: () => <TimePickerDemo />,
      },
      {
        id: "seconds",
        title: "秒の表示と 5 分ステップ",
        description: "showSeconds で秒の select が加わり、HH:mm:ss 形式を入出力します。",
        code: `const [value, setValue] = useState("14:00:30");

<TimePicker
  ariaLabel="記録時刻"
  name="recordedAt"
  onValueChange={setValue}
  showSeconds
  step={5}
  value={value}
/>`,
        render: () => <TimePickerSecondsDemo />,
      },
    ],
    props: [
      {
        name: "value",
        type: "string",
        description: "制御された 24 時間制の時刻文字列（HH:mm または HH:mm:ss）。",
      },
      { name: "defaultValue", type: "string", description: "非制御時の初期時刻。省略時は 00:00。" },
      {
        name: "onValueChange",
        type: "(value: string) => void",
        description: "選択が変わったとき、showSeconds に応じた文字列で呼ばれます。",
      },
      {
        name: "step",
        type: "number",
        defaultValue: "1",
        description: "分の選択肢を刻むステップ（分単位）。",
      },
      {
        name: "showSeconds",
        type: "boolean",
        defaultValue: "false",
        description: "秒の select を表示し、HH:mm:ss を入出力します。",
      },
      { name: "disabled", type: "boolean", description: "すべての select を無効化します。" },
      {
        name: "name",
        type: "string",
        description: "指定すると現在の時刻文字列を hidden input で送信します。",
      },
      {
        name: "ariaLabel",
        type: "string",
        defaultValue: "時刻を選択",
        description: "fieldset のアクセシブル名（i18n 既定値）。",
      },
      { name: "className", type: "string", description: "ルート要素に追加するクラス名。" },
    ],
    a11y: [
      "fieldset がアクセシブル名を持ち、時・分・秒の各 select は「時」「分」「秒」の aria-label を持ちます。",
      "各 select はキーボードで開閉・選択でき、disabled もネイティブに伝播します。",
      "区切りのコロンは aria-hidden で、読み上げでは各 select のラベルと値だけが伝わります。",
    ],
    notes: [
      "入力文字列は正規化され、不正値は 00:00 として扱われます。showSeconds の切り替えでも形式が揃えられます。",
    ],
    related: ["date-picker", "calendar"],
  },
];
