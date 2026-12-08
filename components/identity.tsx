"use client";
import { useEffect, useState } from "react";
import { Sun, Moon, Monitor } from "lucide-react";
import { ThemeProvider, useTheme } from "next-themes";
export function AppearanceProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ThemeProvider
      attribute="data-theme"
      defaultTheme="system"
      enableSystem
      storageKey="upa-appearance-v1"
    >
      {children}
    </ThemeProvider>
  );
}
export function ThemeSwitch({ settings = false }: { settings?: boolean }) {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  if (settings)
    return (
      <label className="field">
        <span>Appearance on this device</span>
        <select
          value={ready ? theme : "system"}
          onChange={(e) => setTheme(e.target.value)}
        >
          <option value="system">Follow device</option>
          <option value="light">Light</option>
          <option value="dark">Dark</option>
        </select>
      </label>
    );
  const dark = ready && resolvedTheme === "dark";
  return (
    <button
      type="button"
      className="themeSwitch"
      aria-label={dark ? "Use light mode" : "Use dark mode"}
      title={dark ? "Use light mode" : "Use dark mode"}
      onClick={() => setTheme(dark ? "light" : "dark")}
    >
      {!ready ? (
        <Monitor size={18} />
      ) : dark ? (
        <Sun size={18} />
      ) : (
        <Moon size={18} />
      )}
    </button>
  );
}
export function Logomark({ animated = false }: { animated?: boolean }) {
  return (
    <svg
      className={"upaMark" + (animated ? " animatedMark" : "")}
      width="42"
      height="42"
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M6 10v17c0 7.7 5.8 13 13.2 13 6.3 0 10.7-3.8 14.8-10l7-10.7"
        stroke="currentColor"
        strokeWidth="5.5"
        strokeLinecap="round"
      />
      <path
        className="markTick"
        d="m17 20 6.3 6.5L39 6"
        stroke="currentColor"
        strokeWidth="5.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength="1"
      />
    </svg>
  );
}
export function Wordmark({ home = false }: { home?: boolean }) {
  return (
    <a
      href="#Welcome"
      className={"wordmark" + (home ? " coverWordmark" : "")}
      aria-label="UPA home"
    >
      <Logomark animated={home} />
      <strong>UPA</strong>
    </a>
  );
}
