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
      aria-hidden="true"
      focusable="false"
    >
      <path
        fill="currentColor"
        d="M3 10c8 0 14 3 19 9v23c-6-6-12-9-19-9zM26 18c5-8 11-13 19-16v23c-7 3-13 8-19 16z"
      />
      <path
        className="bookRibbon"
        fill="#ffda32"
        d="M34 14.5c1.8-1.8 3.8-3.5 6-5v10l-3.2-.4-2.8 4.3z"
      />
    </svg>
  );
}
export function Wordmark({ home = false }: { home?: boolean }) {
  return (
    <a
      href="/#Welcome"
      className={"wordmark" + (home ? " coverWordmark" : "")}
      aria-label="UPA home"
    >
      <Logomark animated={home} />
      <svg
        className="upaLettering"
        viewBox="0 0 82 33"
        width="63"
        height="26"
        fill="currentColor"
        aria-hidden="true"
        focusable="false"
      >
        <path d="M1 2h8v18.2c0 4.6 1.8 6.8 5.6 6.8s5.9-2.2 5.9-6.8V2h6.9v18.4C27.4 28.8 22.8 33 14.4 33 6 33 1 28.6 1 20.4z" />
        <path
          fillRule="evenodd"
          d="M31.5 2h12.3c7.7 0 12.2 3.5 12.2 9.8 0 6.6-4.8 10.4-12.2 10.4h-4.5V32h-7.8zm7.8 5.9v8.4h4.2c3.1 0 4.8-1.6 4.8-4.3s-1.6-4.1-4.8-4.1z"
        />
        <path
          fillRule="evenodd"
          d="M63.7 2h7L82 32h-8.2l-1.9-5.8H61.7l-2 5.8h-7.6zm-.2 18.6h6.6l-3.2-10.2z"
        />
      </svg>
    </a>
  );
}
