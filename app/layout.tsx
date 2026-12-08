import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "UPA · Daily journal",
  description:
    "Daily checklists, habits, workout sets, food logs and yearly activity heatmaps.",
  icons: { icon: "/favicon.svg" },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
