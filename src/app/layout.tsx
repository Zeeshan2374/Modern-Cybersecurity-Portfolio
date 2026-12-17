import "@fontsource-variable/inter/index.css";
import "@fontsource-variable/space-grotesk/index.css";
import "@fontsource-variable/jetbrains-mono/index.css";
import "./style.css";
import { profile as p } from "../data/profile";
const title = "Zeeshan Alam | SOC Analyst | Microsoft Sentinel & Cybersecurity",
  description =
    "Explore Zeeshan Alam’s cybersecurity portfolio featuring SOC operations, Microsoft Sentinel, KQL detection engineering, incident response and cloud security labs.";
const site = process.env.SITE_URL;
export const metadata = {
  title,
  description,
  icons: { icon: "/za.svg" },
  robots: { index: !!site, follow: !!site },
  ...(site
    ? {
        metadataBase: new URL(site),
        alternates: { canonical: site },
        openGraph: { title, description, images: ["/social.jpg"] },
      }
    : {}),
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{if(localStorage.recruit==='true')document.documentElement.classList.add('recruit')}catch{}",
          }}
        />
      </head>
      <body>
        {children}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Person",
              name: p.name,
              jobTitle: p.title,
              sameAs: [p.github, p.linkedin],
              url: site,
            }).replace(/</g, "\\u003c"),
          }}
        />
      </body>
    </html>
  );
}
