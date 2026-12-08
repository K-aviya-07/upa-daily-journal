import type { Metadata } from "next";
import "./globals.css";
import "./edition.css";
import "./cover.css";
import { AppearanceProvider } from "@/components/identity";
export const metadata: Metadata = {
  title: "UPA · Daily journal",
  description:
    "Daily checklists, habits, workout sets, food logs and yearly activity heatmaps.",
  icons: { icon: "/favicon.svg" },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <AppearanceProvider>{children}</AppearanceProvider>
      </body>
    </html>
  );
}
