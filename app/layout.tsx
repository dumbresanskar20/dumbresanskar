import localFont from "next/font/local";
import { Toaster } from "sonner";
import "./globals.css";
import "./responsive.css";
const sans = localFont({
  src: "../node_modules/@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2",
  variable: "--sans",
  weight: "200 800",
  display: "swap",
});
const display = localFont({
  src: "../node_modules/@fontsource/anton/files/anton-latin-400-normal.woff2",
  variable: "--display",
  weight: "400",
  display: "swap",
});
export default function Root({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={sans.variable + " " + display.variable}>
      <body>
        {children}
        <Toaster theme="dark" richColors position="bottom-right" />
      </body>
    </html>
  );
}
