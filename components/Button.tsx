import React from "react";
export default function Button(
  props: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "solid" | "ghost"; danger?: boolean }
) {
  const { variant = "solid", danger = false, className = "", ...rest } = props;
  const base = "inline-flex items-center justify-center rounded-xl px-4 py-2 text-sm font-medium select-none hover:cursor-pointer";
  const solidBase = "text-white shadow-lg";
  const solidGreen = "bg-emerald-500 hover:bg-emerald-600 shadow-emerald-500/20";
  const solidRed = "bg-red-500 hover:bg-red-600 shadow-red-500/20";
  const ghost = "border border-white/15 bg-white/5 hover:bg-white/10 text-white/90";
  const variantClass = variant === "solid" ? `${solidBase} ${danger ? solidRed : solidGreen}` : ghost;
  return <button type="button" className={`${base} ${variantClass} ${className}`} {...rest} />;
}
