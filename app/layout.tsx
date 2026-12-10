import type { Metadata } from "next";
import "./palette.css";
import "./globals.css";
import "./edition.css";
import "./cover.css";
import "./spread.css";
import "./vault.css";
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
        <div className="desktopGate" role="note">
          <p className="desktopMark">UPA</p>
          <h1>UPA is built for your phone</h1>
          <p>
            Open this same address in your phone&rsquo;s browser, then add it to
            your home screen from the browser menu.
          </p>
        </div>
      </body>
    </html>
  );
}
