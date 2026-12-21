import { Accordion as BaseAccordion } from "@base-ui/react/accordion";
import { Progress as BaseProgress } from "@base-ui/react/progress";
import { Tabs as BaseTabs } from "@base-ui/react/tabs";
import { CaretDown } from "@phosphor-icons/react";
import { m } from "motion/react";
import type { ReactNode } from "react";
import { useId, useState } from "react";

import { I484_SPRING_GLIDE, I484_TRANSITION_FAST } from "../tokens/motion.ts";
import { cn } from "../utils/cn.ts";
import { AutoHeightGrain } from "./signature-surfaces.tsx";

import styles from "./navigation.module.css";

/* --- Tabs (Base UI + Motion layoutId smooth slide + AutoHeightGrain) --- */
export interface TabItem {
  content: ReactNode;
  label: ReactNode;
  value: string;
}

export interface TabsProps {
  /** Accessible label for the tab list */
  ariaLabel?: string;
  /** Smoothly animate panel height changes between tabs (default: true) */
  animateHeight?: boolean;
  className?: string;
  defaultValue?: string;
  items: TabItem[];
  onValueChange?: (value: string) => void;
  value?: string;
}

export function Tabs({
  items,
  value,
  defaultValue,
  onValueChange,
  animateHeight = true,
  className,
  ariaLabel,
}: TabsProps) {
  const layoutGroupId = useId();
  const [internal, setInternal] = useState(defaultValue ?? items[0]?.value ?? "");
  const [direction, setDirection] = useState<1 | -1>(1);
  const active = value ?? internal;

  function handleChange(next: string) {
    const prevIdx = items.findIndex((item) => item.value === active);
    const nextIdx = items.findIndex((item) => item.value === next);
    if (prevIdx !== -1 && nextIdx !== -1 && prevIdx !== nextIdx) {
      setDirection(nextIdx > prevIdx ? 1 : -1);
    }
    if (value === undefined) {
      setInternal(next);
    }
    onValueChange?.(next);
  }

  return (
    <BaseTabs.Root
      className={cn(styles.tabsRoot, className)}
      onValueChange={(next) => handleChange(String(next))}
      value={active}
    >
      <BaseTabs.List aria-label={ariaLabel} className={styles.tabsList}>
        {items.map((item) => {
          const isActive = item.value === active;
          return (
            <BaseTabs.Tab className={styles.tabBtn} key={item.value} value={item.value}>
              {isActive ? (
                <m.span
                  aria-hidden="true"
                  className={styles.tabActiveBg}
                  layoutId={`i484-tab-bg-${layoutGroupId}`}
                  transition={I484_SPRING_GLIDE}
                />
              ) : null}
              <span className={styles.tabLabel}>{item.label}</span>
            </BaseTabs.Tab>
          );
        })}
      </BaseTabs.List>
      {animateHeight ? (
        <AutoHeightGrain>
          {items.map((item) => (
            <BaseTabs.Panel className={styles.tabPanel} key={item.value} value={item.value}>
              <m.div
                animate={{ opacity: 1, x: 0 }}
                initial={{ opacity: 0, x: direction * 8 }}
                key={active}
                transition={I484_TRANSITION_FAST}
              >
                {item.content}
              </m.div>
            </BaseTabs.Panel>
          ))}
        </AutoHeightGrain>
      ) : (
        items.map((item) => (
          <BaseTabs.Panel className={styles.tabPanel} key={item.value} value={item.value}>
            <m.div
              animate={{ opacity: 1, x: 0 }}
              initial={{ opacity: 0, x: direction * 8 }}
              key={active}
              transition={I484_TRANSITION_FAST}
            >
              {item.content}
            </m.div>
          </BaseTabs.Panel>
        ))
      )}
    </BaseTabs.Root>
  );
}

/* --- Accordion (Base UI + P3 Indexed Spec-List) --- */
export interface AccordionItemDef {
  /** Optional custom index code (defaults to 01, 02, ...) */
  code?: string;
  content: ReactNode;
  disabled?: boolean;
  title: ReactNode;
  value: string;
}

export interface AccordionProps {
  className?: string;
  defaultValue?: string[];
  items: AccordionItemDef[];
  multiple?: boolean;
  onValueChange?: (value: string[]) => void;
  value?: string[];
}

export function Accordion({
  items,
  defaultValue,
  multiple = true,
  className,
  value,
  onValueChange,
}: AccordionProps) {
  return (
    <BaseAccordion.Root
      className={cn(styles.accRoot, className)}
      defaultValue={defaultValue}
      multiple={multiple}
      onValueChange={(next) => onValueChange?.(next)}
      value={value}
    >
      {items.map((item, idx) => (
        <BaseAccordion.Item
          className={styles.accItem}
          disabled={item.disabled}
          key={item.value}
          value={item.value}
        >
          <BaseAccordion.Header className={styles.accHeader}>
            <BaseAccordion.Trigger className={styles.accTrigger}>
              <span aria-hidden="true" className={styles.accIndex}>
                {item.code ?? String(idx + 1).padStart(2, "0")}
              </span>
              <span className={styles.accTitle}>{item.title}</span>
              <span aria-hidden="true" className={styles.accChevronCell}>
                <CaretDown className={styles.accChevron} size={16} weight="bold" />
              </span>
            </BaseAccordion.Trigger>
          </BaseAccordion.Header>
          <BaseAccordion.Panel className={styles.accPanel}>
            <div className={styles.accPanelInner}>{item.content}</div>
          </BaseAccordion.Panel>
        </BaseAccordion.Item>
      ))}
    </BaseAccordion.Root>
  );
}

/* --- Progress (Base UI) --- */
export interface ProgressProps {
  className?: string;
  label?: string;
  max?: number;
  value: number | null;
}

export function Progress({ value, max = 100, label, className }: ProgressProps) {
  if (value === null) {
    return (
      <BaseProgress.Root className={cn(styles.progressRoot, className)} max={max} value={null}>
        {label ? (
          <div className={styles.progressHeader}>
            <BaseProgress.Label className={styles.progressLabel}>{label}</BaseProgress.Label>
          </div>
        ) : null}
        <BaseProgress.Track className={styles.progressTrack}>
          <BaseProgress.Indicator className={styles.progressIndicator} />
        </BaseProgress.Track>
      </BaseProgress.Root>
    );
  }
  const pct = Math.max(0, Math.min(100, Math.round((value / max) * 100)));
  return (
    <BaseProgress.Root className={cn(styles.progressRoot, className)} max={max} value={value}>
      {label ? (
        <div className={styles.progressHeader}>
          <BaseProgress.Label className={styles.progressLabel}>{label}</BaseProgress.Label>
          <span className={styles.progressValue}>{pct}%</span>
        </div>
      ) : null}
      <BaseProgress.Track className={styles.progressTrack}>
        <BaseProgress.Indicator className={styles.progressIndicator} />
      </BaseProgress.Track>
    </BaseProgress.Root>
  );
}
