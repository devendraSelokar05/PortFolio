import { Inter } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import Navbar from "@/components/navbar";
import { Toaster } from "@/components/ui/toaster";
import SmoothScroll from "@/components/smooth-scroll";
import Layout from "@/components/layout";
import SplashCursor from "@/components/animations/splash-cursor";
const inter = Inter({
  subsets: ["latin"]
});
export const metadata = {
  title: "Devendra Selokar | Full Stack Developer",
  description: "Full Stack Developer specializing in React, Next.js, Node.js, and MongoDB",
  keywords: ["developer", "portfolio", "react", "next.js", "node.js", "mongodb", "full stack"],
  authors: [{
    name: "Devendra Selokar"
  }],
  openGraph: {
    type: "website",
    locale: "en_US",
    title: "Devendra Selokar | Full Stack Developer",
    description: "Full Stack Developer specializing in React, Next.js, Node.js, and MongoDB",
    siteName: "Devendra Selokar Portfolio"
  },
  twitter: {
    card: "summary_large_image",
    title: "Devendra Selokar | Full Stack Developer",
    description: "Full Stack Developer specializing in React, Next.js, Node.js, and MongoDB"
  },
  // Lives in public/ because app/icon.svg breaks the build when the project path contains an apostrophe
  icons: {
    icon: "/icon.svg"
  },
  generator: 'v0.dev'
};
export default function RootLayout({
  children
}) {
  return <html lang="en" suppressHydrationWarning>
      <body className={inter.className} suppressHydrationWarning>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
            <Layout>
              <Navbar />
              {children}
              <Toaster />
              <SmoothScroll />
              <SplashCursor />
            </Layout>
        </ThemeProvider>
      </body>
    </html>;
}