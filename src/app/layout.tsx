import type { Metadata } from "next";
import { PaletteSync } from "@/components/board/appearance";
import { ThemeProvider } from "@/components/theme-provider";
import { getSiteUrl } from "@/lib/site-url";
import "./globals.css";

const description = "Read announcements, deadlines, events, and opportunities for students, employees, and visitors on BulletinX.";
export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: { default: "BulletinX | Community notice board", template: "%s | BulletinX" },
  description,
  applicationName: "BulletinX",
  alternates: { types: { "application/rss+xml": "/feed.xml" } },
  openGraph: {
    type: "website",
    siteName: "BulletinX",
    description,
    images: [{ url: "/assets/board-library.webp", width: 1200, height: 880, alt: "Campus library reading room" }],
  },
  twitter: { card: "summary_large_image", description, images: ["/assets/board-library.webp"] },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: `try{var p=location.pathname,s=p==="/admin"||p.startsWith("/admin/")?"admin":"public",v=localStorage.getItem("bulletinx:palette:"+s);if(["violet","ink","ember","rose"].includes(v))document.documentElement.dataset.palette=v}catch{}` }} />
      </head>
      <body>
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem disableTransitionOnChange>
          <PaletteSync />
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
