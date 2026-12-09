import type { Metadata, Viewport } from "next";
import "./palette.css";
import "./globals.css";
import "./edition.css";
import "./cover.css";
import "./spread.css";
import "./phone.css";
import { AppearanceProvider } from "@/components/identity";
export const metadata: Metadata = {
  title: "UPA · Daily journal",
  description:
    "A personal logbook for daily plans, training, meals, water and activity heatmaps.",
  manifest: "/manifest.webmanifest",
  applicationName: "UPA Daily Journal",
  appleWebApp: { capable: true, title: "UPA" },
  icons: {
    icon: "/favicon.svg",
    apple: [
      { url: "/icons/journal-180.png", sizes: "180x180", type: "image/png" },
    ],
  },
};
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#090909" },
  ],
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
