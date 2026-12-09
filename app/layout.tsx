import type { Metadata } from "next";
import "./palette.css";
import "./globals.css";
import "./edition.css";
import "./cover.css";
import "./spread.css";
import { AppearanceProvider } from "@/components/identity";
export const metadata: Metadata = {
  title: "UPA · Daily journal",
  description:
    "A personal logbook for daily plans, training, meals, water and activity heatmaps.",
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
