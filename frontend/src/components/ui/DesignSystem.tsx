import React from "react";
import { Moon, Sun, Minus, Plus } from "lucide-react";

export function BrandLogo({
  size = "md",
  showTagline = false,
}: {
  size?: "sm" | "md" | "lg";
  showTagline?: boolean;
}) {
  const iconSize = size === "sm" ? 30 : size === "lg" ? 44 : 36;
  const textSize = size === "sm" ? "text-lg" : size === "lg" ? "text-2xl" : "text-xl";

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0"
      >
        <rect width="40" height="40" rx="10" fill="#172B4D" />
        <path
          d="M9 19.5L20 10L31 19.5V30.5C31 31.0523 30.5523 31.5 30 31.5H10C9.44772 31.5 9 31.0523 9 30.5V19.5Z"
          stroke="#FFFFFF"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path d="M16 31.5V22H24V31.5" stroke="#E89B52" strokeWidth="2" strokeLinecap="round" />
        <path d="M20 10V17.5" stroke="#526B8A" strokeWidth="1.5" strokeDasharray="2 2" />
        <circle cx="20" cy="17.5" r="2" fill="#E89B52" />
      </svg>
      <div className="flex flex-col leading-none">
        <span className={`font-display font-bold tracking-tight ${textSize} text-[#172B4D] dark:text-white`}>
          Home<span className="text-[#E89B52]">Planner</span>
        </span>
        {showTagline && (
          <span className="text-[11px] font-medium tracking-wide text-[#788397] dark:text-slate-400 mt-1">
            Plan Your Dream. Design Your Future.
          </span>
        )}
      </div>
    </div>
  );
}

type ButtonVariant = "primary" | "accent" | "secondary" | "outline" | "ghost" | "danger";
type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: React.ReactNode;
}

export function Button({
  variant = "primary",
  size = "md",
  icon,
  children,
  className = "",
  ...rest
}: ButtonProps) {
  const variants: Record<ButtonVariant, string> = {
    primary:
      "bg-[#172B4D] hover:bg-[#1E3863] text-white shadow-sm dark:bg-[#E89B52] dark:text-[#172B4D] dark:hover:bg-[#F2AA65]",
    accent:
      "bg-[#E89B52] hover:bg-[#DC8D43] text-white shadow-sm font-semibold",
    secondary:
      "bg-[#526B8A] hover:bg-[#435975] text-white shadow-sm",
    outline:
      "border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#151E30] text-[#202938] dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/70",
    ghost:
      "text-[#526B8A] dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70",
    danger:
      "bg-[#DC5656] hover:bg-[#C74444] text-white shadow-sm",
  };

  const sizes: Record<ButtonSize, string> = {
    sm: "px-3 py-1.5 text-xs rounded-lg gap-1.5",
    md: "px-4 py-2 text-sm rounded-xl gap-2",
    lg: "px-6 py-3 text-base rounded-xl gap-2.5",
  };

  return (
    <button
      className={`inline-flex items-center justify-center font-medium transition-all duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.99] ${variants[variant]} ${sizes[size]} ${className}`}
      {...rest}
    >
      {icon}
      {children}
    </button>
  );
}

export function Card({
  children,
  className = "",
  onClick,
}: {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}) {
  return (
    <div
      onClick={onClick}
      className={`bg-white dark:bg-[#151E30] border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-[0_2px_12px_rgba(23,43,77,0.04)] dark:shadow-[0_4px_18px_rgba(0,0,0,0.28)] ${
        onClick ? "cursor-pointer" : ""
      } ${className}`}
    >
      {children}
    </div>
  );
}

export function Badge({
  children,
  tone = "neutral",
  className = "",
}: {
  children: React.ReactNode;
  tone?: "neutral" | "success" | "accent" | "primary" | "danger";
  className?: string;
}) {
  const tones = {
    neutral: "bg-slate-100 text-[#526B8A] dark:bg-slate-800 dark:text-slate-300",
    success: "bg-[#299D72]/12 text-[#299D72] dark:bg-[#299D72]/20 dark:text-[#34B888]",
    accent: "bg-[#E89B52]/15 text-[#C9782D] dark:bg-[#E89B52]/20 dark:text-[#F4B06E]",
    primary: "bg-[#172B4D]/10 text-[#172B4D] dark:bg-slate-700 dark:text-slate-100",
    danger: "bg-[#DC5656]/12 text-[#DC5656] dark:bg-[#DC5656]/20 dark:text-[#F06A6A]",
  };
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${tones[tone]} ${className}`}>
      {children}
    </span>
  );
}

export function ThemeToggle({
  dark,
  onToggle,
}: {
  dark: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label="Toggle light or dark theme"
      title={dark ? "Switch to Light Mode" : "Switch to Dark Mode"}
      className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#151E30] text-[#526B8A] dark:text-slate-300 hover:text-[#172B4D] dark:hover:text-white transition-colors cursor-pointer"
    >
      {dark ? <Sun className="w-4 h-4 text-[#E89B52]" /> : <Moon className="w-4 h-4" />}
    </button>
  );
}

export function StepperCounter({
  label,
  value,
  min = 0,
  max = 10,
  onChange,
  icon,
}: {
  label: string;
  value: number;
  min?: number;
  max?: number;
  onChange: (val: number) => void;
  icon?: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-[#1B273D]/60">
      <div className="flex items-center gap-2.5">
        {icon && <span className="text-[#526B8A] dark:text-slate-300">{icon}</span>}
        <span className="text-sm font-medium text-[#202938] dark:text-slate-100">{label}</span>
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onChange(Math.max(min, value - 1))}
          disabled={value <= min}
          className="w-7 h-7 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#151E30] flex items-center justify-center text-[#526B8A] hover:text-[#172B4D] disabled:opacity-40 cursor-pointer"
        >
          <Minus className="w-3.5 h-3.5" />
        </button>
        <span className="w-6 text-center font-mono-arch text-sm font-semibold text-[#172B4D] dark:text-white">
          {value}
        </span>
        <button
          type="button"
          onClick={() => onChange(Math.min(max, value + 1))}
          disabled={value >= max}
          className="w-7 h-7 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#151E30] flex items-center justify-center text-[#526B8A] hover:text-[#172B4D] disabled:opacity-40 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
