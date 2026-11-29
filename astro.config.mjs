// @ts-check
import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";

// Statisk sajt utan klient-JS som standard. Inga externa skript får läggas
// till här – cookiefriheten (LEK 9 kap. 28 §) förutsätter det. Se BYGGSPEC.md.
export default defineConfig({
  site: "https://ringa.se",
  trailingSlash: "always",
  // TA INTE BORT. Från Astro 7 tar komprimeringen bort mellanslaget före
  // varje inline-länk som börjar på ny rad i källan, vilket klistrar ihop
  // ordet före med länktexten ("telefon?Kontrollera") över hela sajten.
  // Upptäckt vid uppgraderingen 5 → 7 (2026-11-29). Vinsten i filstorlek
  // är försumbar; sajten är 760 kB total.
  compressHTML: false,
  // Pilotsidor hålls utanför sitemapen tills de är färdiga (se noindex).
  integrations: [
    sitemap({ filter: (page) => !page.includes("/verktyg/abonnemangsvaljare/") }),
  ],
});
