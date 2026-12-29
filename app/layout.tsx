import type { Metadata, Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import "./globals.css";

const description = "Design & development studio. Coming soon.";

export const metadata: Metadata = {
  metadataBase: new URL("https://2am.global"),
  title: "2AM Studio",
  description,
  alternates: { canonical: "/" },
  openGraph: {
    title: "2AM Studio",
    description,
    url: "/",
    siteName: "2AM Studio",
    type: "website",
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#000000" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={GeistSans.variable}>
      <body>{children}</body>
    </html>
  );
}
