import type { Metadata, Viewport } from "next";
import { IBM_Plex_Sans, Schibsted_Grotesk } from "next/font/google";
import "./globals.css";
import "./site.css";
import { ThemeProvider } from "@/components/portfolio/ThemeProvider";
import { SiteFrame } from "@/components/site/SiteFrame";
import { PortfolioAnalytics } from "@/components/site/PortfolioAnalytics";

// Self-hosted by next/font: no request to Google at runtime, no layout shift.
const plex = IBM_Plex_Sans({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-plex", display: "swap" });
const schibsted = Schibsted_Grotesk({ subsets: ["latin"], weight: ["500", "600", "700"], variable: "--font-schibsted", display: "swap" });

export const metadata: Metadata = {
  title: "Salomon Diei | AI agents and continual learning",
  description: "Salomon Diei researches AI agents and continual learning at the DICE Lab, KOREATECH: how agents get better at their tasks the more they work.",
  metadataBase: new URL("https://salomon.reinvent-labs.com"),
  authors: [{ name: "Salomon Diei", url: "https://github.com/salomondiei08" }],
  creator: "Salomon Diei",
  publisher: "Salomon Diei",
  alternates: {
    canonical: "https://salomon.reinvent-labs.com",
  },
  openGraph: {
    title: "Salomon Diei | AI agents and continual learning",
    description: "I research AI agents and continual learning at the DICE Lab, KOREATECH.",
    type: "website",
    locale: "en_US",
    url: "https://salomon.reinvent-labs.com",
    siteName: "Salomon Diei Portfolio",
    images: [
      {
        url: "https://salomon.reinvent-labs.com/images/salomon.JPG",
        width: 1200,
        height: 630,
        alt: "Salomon Diei",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Salomon Diei | AI agents and continual learning",
    description: "I research AI agents and continual learning at the DICE Lab, KOREATECH.",
    images: ["https://salomon.reinvent-labs.com/images/salomon.JPG"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  verification: {
    // Add verification tokens once you connect Google Search Console and Bing Webmaster Tools
    // google: "your-google-verification-code",
    // bing: "your-bing-verification-code",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  // Do NOT set maximumScale or userScalable=false — Google penalises sites that block pinch-zoom.
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fafafb" },
    { media: "(prefers-color-scheme: dark)", color: "#0c0d10" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${plex.variable} ${schibsted.variable}`} suppressHydrationWarning>
      <head>
        {/* Blocking theme script — runs before any CSS/render to prevent dark/light flash.
            Reads localStorage and sets the class on <html> before React hydrates. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var t=localStorage.getItem('theme')||'dark';document.documentElement.classList.add(t,'no-transitions');requestAnimationFrame(function(){requestAnimationFrame(function(){document.documentElement.classList.remove('no-transitions')})});}catch(e){}`,
          }}
        />

        {/* Structured Data — Person entity with @id for cross-page linkage */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Person",
              "@id": "https://salomon.reinvent-labs.com/#person",
              name: "Salomon Diei",
              alternateName: "Salomon DIEI",
              url: "https://salomon.reinvent-labs.com",
              image: "https://salomon.reinvent-labs.com/images/salomon.JPG",
              email: "salomondiei08@gmail.com",
              sameAs: [
                "https://github.com/salomondiei08",
                "https://linkedin.com/in/salomondiei",
                "https://scholar.google.com/citations?user=bIQ_LpQAAAAJ",
                "https://orcid.org/0009-0008-5141-5624",
                "https://www.tiktok.com/@salomondiei",
                "https://www.youtube.com/@Reinvent-Labs",
              ],
              jobTitle: "AI researcher",
              worksFor: {
                "@type": "EducationalOrganization",
                name: "Korea University of Technology and Education",
                alternateName: "KOREATECH",
              },
              alumniOf: [
                {
                  "@type": "EducationalOrganization",
                  name: "Korea University of Technology and Education",
                  alternateName: "KOREATECH",
                },
                {
                  "@type": "EducationalOrganization",
                  name: "Institut Ivoirien de Technologie",
                },
              ],
              knowsAbout: [
                "AI agents",
                "Continual learning",
                "Agent memory",
                "Artificial Intelligence",
                "Machine Learning",
                "Flutter Development",
                "Python Programming",
                "Mobile Development",
                "Cloud Computing",
                "FastAPI",
                "Computer Vision",
                "Natural Language Processing",
              ],
              award: [
                "Gorange 5G Hackathon 1st Place",
                "GDG DevFest Hackathon Top 10",
                "Korean Government Scholarship (GKS) Recipient",
                "Google Cloud Certified Associate Cloud Engineer",
              ],
              address: {
                "@type": "PostalAddress",
                addressLocality: "Cheonan-si",
                addressCountry: "South Korea",
              },
            }),
          }}
        />

        {/* WebSite entity — links the Person to a canonical web presence */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebSite",
              "@id": "https://salomon.reinvent-labs.com/#website",
              name: "Salomon Diei",
              url: "https://salomon.reinvent-labs.com",
              description: "Salomon Diei researches AI agents and continual learning at the DICE Lab, KOREATECH.",
              author: {
                "@type": "Person",
                "@id": "https://salomon.reinvent-labs.com/#person",
              },
              inLanguage: "en-US",
            }),
          }}
        />
      </head>
      <body className="antialiased min-h-screen">
        <ThemeProvider>
          <SiteFrame>{children}</SiteFrame>
        </ThemeProvider>
        {process.env.VERCEL_ENV === "production" && <PortfolioAnalytics />}
      </body>
    </html>
  );
}
