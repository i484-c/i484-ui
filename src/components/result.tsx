import { CheckCircle, Compass, Info, LockKey, Warning, WarningCircle } from "@phosphor-icons/react";
import type { ReactNode } from "react";

import { cn } from "../utils/cn.ts";

import styles from "./result.module.css";

export type ResultStatus = "success" | "error" | "warning" | "info" | "404" | "403";
export type ResultSize = "sm" | "md" | "lg";

export interface ResultProps {
  className?: string;
  description?: ReactNode;
  extra?: ReactNode;
  /** Custom icon slot; defaults to a bold Phosphor status icon */
  icon?: ReactNode;
  size?: ResultSize;
  status?: ResultStatus;
  title: ReactNode;
}

const ICON_SIZE: Record<ResultSize, number> = {
  lg: 32,
  md: 26,
  sm: 22,
};

function DefaultResultIcon({ size, status }: { size: ResultSize; status: ResultStatus }) {
  const iconSize = ICON_SIZE[size];
  const iconProps = {
    "aria-hidden": true,
    size: iconSize,
    weight: "bold",
  } as const;

  switch (status) {
    case "success":
      return <CheckCircle {...iconProps} />;
    case "error":
      return <WarningCircle {...iconProps} />;
    case "warning":
      return <Warning {...iconProps} />;
    case "404":
      return <Compass {...iconProps} />;
    case "403":
      return <LockKey {...iconProps} />;
    default:
      return <Info {...iconProps} />;
  }
}

export function Result({
  className,
  description,
  extra,
  icon,
  size = "md",
  status = "info",
  title,
}: ResultProps) {
  const role = status === "error" || status === "warning" ? "alert" : "status";
  const TitleTag = size === "sm" ? "h3" : "h2";

  return (
    <div
      className={cn(styles.result, styles[size], className)}
      data-size={size}
      data-status={status}
      role={role}
    >
      <span className={styles.icon}>
        {icon ?? <DefaultResultIcon size={size} status={status} />}
      </span>
      <TitleTag className={styles.title}>{title}</TitleTag>
      {description !== undefined && description !== null ? (
        <div className={styles.description}>{description}</div>
      ) : null}
      {extra !== undefined && extra !== null ? <div className={styles.extra}>{extra}</div> : null}
    </div>
  );
}
