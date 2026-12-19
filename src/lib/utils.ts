/**
 * src/lib/utils.ts
 * Utility helpers for class names and common functions.
 */

import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatNumber(value: number, decimals: number = 1): string {
  return value.toFixed(decimals);
}

export function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

export function kPaToBarG(kPa: number): number {
  return (kPa - 101.3) / 100;
}

export function barGToKPa(barG: number): number {
  return 101.3 + barG * 100;
}