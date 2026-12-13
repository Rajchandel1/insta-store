"use client";

import AsyncButton from "@/components/AsyncButton";
import type { CSSProperties } from "react";

export default function DialogCloseButton({
  onClick,
  label = "Close dialog",
  className = "",
  style,
  disabled = false,
}: {
  onClick: () => void;
  label?: string;
  className?: string;
  style?: CSSProperties;
  disabled?: boolean;
}) {
  return (
    <AsyncButton
      type="button"
      onClick={onClick}
      aria-label={label}
      className={`dialog-close-button ${className}`}
      style={style}
      disabled={disabled}
    >
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
        <path d="m6 6 12 12M18 6 6 18" />
      </svg>
    </AsyncButton>
  );
}
