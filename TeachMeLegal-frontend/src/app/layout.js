import { Plus_Jakarta_Sans, Inter, Cormorant_Garamond } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "../components/ThemeProvider";
import { CartProvider } from "../context/CartContext";
import CartDrawer from "../components/CartDrawer";
import AnalyticsTracker from "../components/AnalyticsTracker";
import { getSiteUrl, SITE_INFO } from "../lib/siteConfig";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const siteUrl = getSiteUrl();

export const metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Teach Me Legal | Simplifying Indian Law with Adv. Prashant Jha",
    template: "%s | Teach Me Legal",
  },
  description: SITE_INFO.description,
  keywords: [
    "Teach Me Legal",
    "Advocate Prashant Jha",
    "Indian Law Courses",
    "Judiciary Exam Preparation PCS-J",
    "Banking Law Notes India",
    "Supreme Court Case Analysis",
    "LLB Study Material New Delhi",
    "Constitutional Law India",
  ],
  authors: [{ name: SITE_INFO.founder, url: `${siteUrl}/about` }],
  creator: SITE_INFO.founder,
  publisher: SITE_INFO.name,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: siteUrl,
    siteName: SITE_INFO.name,
    title: "Teach Me Legal | Simplifying Indian Law",
    description: SITE_INFO.description,
    images: [{ url: "/icon.png", width: 512, height: 512, alt: "Teach Me Legal" }],
  },
  twitter: {
    card: "summary",
    title: "Teach Me Legal | Simplifying Law",
    description: SITE_INFO.description,
    images: ["/icon.png"],
  },
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon.ico",
    apple: "/icon.png",
  },
};

export default function RootLayout({ children }) {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "EducationalOrganization",
    name: SITE_INFO.name,
    alternateName: "TeachMeLegal",
    url: siteUrl,
    logo: `${siteUrl}/icon.png`,
    description: SITE_INFO.description,
    email: SITE_INFO.email,
    telephone: SITE_INFO.phone,
    areaServed: {
      "@type": "Country",
      name: "India",
    },
    address: {
      "@type": "PostalAddress",
      streetAddress: "Dwarka",
      addressLocality: "New Delhi",
      addressRegion: "Delhi NCR",
      postalCode: "110059",
      addressCountry: "IN",
    },
    founder: {
      "@type": "Person",
      name: SITE_INFO.founder,
      jobTitle: "Advocate",
      affiliation: {
        "@type": "Organization",
        name: "Supreme Court of India & Delhi High Court",
      },
    },
  };

  return (
    <html
      lang="en"
      className={`h-full antialiased ${plusJakarta.variable} ${inter.variable} ${cormorant.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
          <CartProvider>
            <AnalyticsTracker />
            {children}
            <CartDrawer />
          </CartProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
