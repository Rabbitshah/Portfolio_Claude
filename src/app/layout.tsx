import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Syne } from "next/font/google";
import { MobileMenu } from "@/components/MobileMenu/MobileMenu";
import { SiteNav } from "@/components/SiteNav/SiteNav";
import { env } from "@/env";
import { site } from "@/lib/content";
import { buildMetadata, resolveSiteUrl } from "@/lib/seo";
import { jsFlagScript } from "@/lib/jsFlag";
import { themeInitScript } from "@/lib/theme";
import "./globals.css";

const heading = Syne({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-syne",
  display: "swap",
});

const sans = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = buildMetadata(
  site,
  resolveSiteUrl(env),
  env.SITE_INDEXABLE,
);

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // suppressHydrationWarning: the inline scripts set data-theme and data-js before React hydrates.
    <html
      lang="en"
      // Next jumps straight to the section on a page change instead of scrolling to it.
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={`${heading.variable} ${sans.variable} ${mono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <script dangerouslySetInnerHTML={{ __html: jsFlagScript }} />
      </head>
      <body>
        <SiteNav />
        <MobileMenu />
        {children}
      </body>
    </html>
  );
}
