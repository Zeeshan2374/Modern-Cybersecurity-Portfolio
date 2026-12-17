const preview = process.env.NEXT_PUBLIC_STATIC === "1";
export default {
  trailingSlash: preview,
  output: preview ? "export" : "standalone",
  devIndicators: false,
  experimental: { cpus: 3 },
  ...(preview
    ? {}
    : {
        async headers() {
          return [
            {
              source: "/:path*",
              headers: Object.entries({
                "X-Content-Type-Options": "nosniff",
                "Referrer-Policy": "no-referrer",
                "X-Frame-Options": "SAMEORIGIN",
                "Permissions-Policy":
                  "camera=(), microphone=(), geolocation=()",
                "Strict-Transport-Security": "max-age=31536000",
                "Content-Security-Policy":
                  "default-src 'self'; script-src 'self' 'unsafe-inline' " +
                  (process.env.NODE_ENV === "development"
                    ? "'unsafe-eval' "
                    : "") +
                  "; style-src 'self' 'unsafe-inline'; img-src 'self' blob: data:; object-src 'none'; base-uri 'self'; frame-ancestors 'self'; form-action 'self'; connect-src 'self'" +
                  (process.env.NODE_ENV === "development" ? " ws:" : ""),
              }).map(([key, value]) => ({ key, value })),
            },
          ];
        },
      }),
};
