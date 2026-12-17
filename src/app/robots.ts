export const dynamic = "force-static";
export default function robots() {
  const site = process.env.SITE_URL;
  return site
    ? { rules: { userAgent: "*", allow: "/" }, sitemap: site + "/sitemap.xml" }
    : { rules: { userAgent: "*", disallow: "/" } };
}
