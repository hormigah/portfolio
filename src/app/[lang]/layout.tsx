import type { Metadata } from "next";
import { Hanken_Grotesk, Martian_Mono } from "next/font/google";
import { notFound } from "next/navigation";
import { ExplorerProvider } from "@/components/career/explorer-context";
import { SiteHeader } from "@/components/site-header";
import { Terminal } from "@/components/terminal";
import { profile } from "@/content/profile";
import { hasLocale, locales } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { buildTerminalData } from "@/lib/terminal";
import { siteUrl } from "@/lib/site";
import { themeScript } from "@/lib/theme";
import "../globals.css";

const display = Martian_Mono({
  variable: "--font-display",
  subsets: ["latin"],
});

const body = Hanken_Grotesk({
  variable: "--font-body",
  subsets: ["latin"],
});

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = getDictionary(lang).meta;

  return {
    title: t.title,
    description: t.description,
    metadataBase: siteUrl,
    alternates: {
      canonical: `/${lang}`,
      languages: { ...Object.fromEntries(locales.map((l) => [l, `/${l}`])), "x-default": "/en" },
    },
    openGraph: {
      title: t.title,
      description: t.description,
      type: "website",
      locale: lang === "es" ? "es_CO" : "en_US",
    },
  };
}

export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  return (
    <html lang={lang} className={`${display.variable} ${body.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-dvh">
        <ExplorerProvider>
          <SiteHeader lang={lang} />
          {children}
          <Terminal lang={lang} data={buildTerminalData(lang)} email={profile.email} />
        </ExplorerProvider>
      </body>
    </html>
  );
}
