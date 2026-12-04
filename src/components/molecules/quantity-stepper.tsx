"use client";

import { cn } from "@/lib/cn";
import { useId } from "react";

export type QuantityStepperLabels = {
  quantity: string;
  decrease: string;
  increase: string;
};

type QuantityStepperProps = {
  value: number;
  onChange: (next: number) => void;
  labels: QuantityStepperLabels;
  min?: number;
  max?: number;
  className?: string;
};

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, Math.floor(value)));
}

const BUTTON =
  "inline-flex min-h-12 min-w-11 cursor-pointer items-center justify-center px-3 text-lg font-semibold text-foreground transition-colors hover:bg-muted focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-40";

/** Controlled −/+ quantity input (min-h-12 touch target). */
export function QuantityStepper({
  value,
  onChange,
  labels,
  min = 1,
  max = 99,
  className,
}: QuantityStepperProps) {
  const inputId = useId();
  const current = clamp(value, min, max);

  return (
    <div
      role="group"
      aria-label={labels.quantity}
      className={cn("inline-flex items-stretch overflow-hidden rounded-lg border border-border bg-background", className)}
    >
      <button
        type="button"
        className={BUTTON}
        onClick={() => onChange(clamp(current - 1, min, max))}
        disabled={current <= min}
        aria-label={labels.decrease}
        aria-controls={inputId}
      >
        <span aria-hidden>−</span>
      </button>
      <input
        id={inputId}
        type="number"
        inputMode="numeric"
        min={min}
        max={max}
        value={current}
        aria-label={labels.quantity}
        onChange={(event) => onChange(clamp(Number(event.target.value) || min, min, max))}
        className="w-12 min-h-12 border-x border-border bg-transparent text-center text-base font-semibold tabular-nums text-foreground [appearance:textfield] focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
      />
      <button
        type="button"
        className={BUTTON}
        onClick={() => onChange(clamp(current + 1, min, max))}
        disabled={current >= max}
        aria-label={labels.increase}
        aria-controls={inputId}
      >
        <span aria-hidden>+</span>
      </button>
    </div>
  );
}
