import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import { brand, environment } from "@/lib/config";

import { AnalyticsConsent } from "@/components/analytics-consent";
import "./globals.css";
import "./broadcast.css";
import "./watch.css";
import "./data-boards.css";
import "./long-tail.css";

export async function generateMetadata(): Promise<Metadata> {
  const requestHeaders = await headers();
  const host = requestHeaders.get("x-forwarded-host") ?? requestHeaders.get("host");
  const protocol = requestHeaders.get("x-forwarded-proto") ?? (host?.includes("localhost") ? "http" : "https");
  const origin = host ? `${protocol}://${host}` : environment.siteUrl;

  return {
    metadataBase: new URL(origin),
    title: {
      default: `${brand.name} — ${brand.tagline}`,
      template: `%s | ${brand.name}`,
    },
    description: brand.description,
    applicationName: brand.name,
    openGraph: {
      type: "website",
      title: `${brand.name} — ${brand.tagline}`,
      description: brand.description,
      siteName: brand.name,
    },
    twitter: {
      card: "summary",
      title: `${brand.name} — ${brand.tagline}`,
      description: brand.description,
    },
    other: {
      // TicketNetwork affiliate signup (Impact). Verification meta required in
      // the homepage <head>; rendered on every page via the root layout.
      "impact-site-verification": "c81c4223-6b4f-49f8-8ae5-93b6cc54ffb0",
    },
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#070c14",
  colorScheme: "dark",
  userScalable: true,
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const requestHeaders = await headers();
  const host = requestHeaders.get("x-forwarded-host") ?? requestHeaders.get("host");
  const protocol = requestHeaders.get("x-forwarded-proto") ?? (host?.includes("localhost") ? "http" : "https");
  const origin = host ? `${protocol}://${host}` : environment.siteUrl;
  const structuredData = {"@context":"https://schema.org","@type":"Organization","name":"Oak and Main Developers LLC","url":origin};

  return (
    <html lang="en" data-environment="editorial" className="bg-background">
      <body
        className={"font-sans antialiased"}
      >
        <script type="application/ld+json">
          {JSON.stringify(structuredData).replaceAll("<", "\\u003c")}
        </script>
        <header className="editorial-header"><a href="/">Duke Fantasy</a><nav aria-label="Main navigation"><a href="/fantasy-desk">Fantasy desk</a><a href="/data-sources">Data policy</a><a href="/about">About</a></nav></header>
        <div className="editorial-body">{children}</div>
        <footer className="editorial-header"><nav aria-label="Policies"><a href="/privacy">Privacy</a><a href="/cookies">Cookies</a><a href="/terms">Terms</a><a href="/affiliate-disclosure">Disclosure</a><a href="/responsible-gaming">Responsible gaming</a><a href="/contact">Contact</a></nav></footer>
        <AnalyticsConsent />
      </body>
    </html>
  );
}
