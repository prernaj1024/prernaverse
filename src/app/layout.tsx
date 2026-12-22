import type { Metadata, Viewport } from "next";
import { Outfit, Plus_Jakarta_Sans } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { site } from "@/content/site";
import { ThemeProvider } from "@/theme/ThemeProvider";
import { themeBootScript } from "@/theme/theme-boot";
import "./globals.css";

const display = Outfit({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-outfit",
});

const sans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-jakarta",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://prernaverse.vercel.app"),
  title: {
    default: "PRERNAVERSE",
    template: "%s · PRERNAVERSE",
  },
  description: site.description,
  openGraph: {
    type: "website",
    url: "/",
    siteName: "PRERNAVERSE",
    title: "Prerna Jawalkar · Web Development Intern",
    description: site.description,
  },
  twitter: {
    card: "summary_large_image",
    title: "Prerna Jawalkar · Web Development Intern",
    description: site.description,
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f5f5f7" },
    { media: "(prefers-color-scheme: dark)", color: "#000000" },
  ],
  colorScheme: "light dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable} h-full antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBootScript }} />
      </head>
      <body className="relative min-h-full font-sans text-ink" suppressHydrationWarning>
        <ThemeProvider>
          <a
            href="#presence"
            className="absolute left-4 top-4 z-50 -translate-y-24 rounded-[12px] border border-line bg-paper px-4 py-2 text-sm text-ink shadow-[var(--shadow-soft)] focus:translate-y-0"
          >
            Skip to content
          </a>
          {children}
        </ThemeProvider>
        <Analytics />
      </body>
    </html>
  );
}
