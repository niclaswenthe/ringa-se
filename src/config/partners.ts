// Central konfig för alla utgående affiliatelänkar. [KRAV]
// Ändras spårningslänkarna görs det HÄR – på ett ställe.
// Denna fil får inte ändras av agentpipelinen.

export interface Partner {
  /** Utlänkens mål. Spårningslänk när tracking = true, annars partnerns publika sajt. */
  url: string;
  /** Namn som visas på knappen. */
  label: string;
  /** Affiliatenätverk som förmedlar provisionen. */
  network: "Adtraction" | "Impact" | "TBD";
  /** True när riktig spårningslänk är inlagd. */
  tracking: boolean;
  /**
   * Destinationsspecifika spårningslänkar (djuplänkar). Nyckeln anges i
   * AffiliateButton via prop `mal`. Saknas nyckeln används `url`.
   * Varje länk skapas i nätverkets gränssnitt mot en landningssida hos
   * partnern och landar därmed direkt rätt i stället för på startsidan.
   */
  deepLinks?: Record<string, string>;
}

export const partners = {
  airalo: {
    url: "https://airalo.pxf.io/vDgRVe",
    label: "Airalo",
    network: "Impact",
    tracking: true,
    deepLinks: {
      // → https://www.airalo.com/sv-SE/<land>-esim
      thailand: "https://airalo.pxf.io/AgYJj1",
      usa: "https://airalo.pxf.io/zzDL4M",
      turkiet: "https://airalo.pxf.io/n4e0y7",
      storbritannien: "https://airalo.pxf.io/OYL2bN",
    },
  },
  tre: {
    url: "https://at.tre.se/t/t?a=1243479444&as=2105825431&t=2&tk=1",
    label: "Tre",
    network: "Adtraction",
    tracking: true,
    deepLinks: {
      // Adtraction djuplänkar via &url=<urlencodad destination>.
      "3varlden":
        "https://at.tre.se/t/t?a=1243479444&as=2105825431&t=2&tk=1&url=https%3A%2F%2Fwww.tre.se%2Fhandla%2Ftjanster%2F3varlden",
    },
  },
  // Tele2 skriver om URL:en vid djuplänkning och tappar då at_gd-parametern
  // – därför enbart baslänk, som behåller spårningen hela vägen.
  tele2: {
    url: "https://at.to.tele2.se/t/t?a=1864648074&as=2105825431&t=2&tk=1",
    label: "Tele2",
    network: "Adtraction",
    tracking: true,
  },
  // Telias baslänk landar redan på abonnemangssidan, så ingen djuplänk
  // behövs. Spårningen ligger både i at_gd-parametern och i en cookie.
  telia: {
    url: "https://go.telia.se/t/t?a=1960510145&as=2105825431&t=2&tk=1",
    label: "Telia",
    network: "Adtraction",
    tracking: true,
  },
  // Hallon låser destinationen till sin egen kampanjsida (/affiliates) –
  // djuplänkning via &url= ignoreras. Sidan är en vanlig abonnemangssida.
  hallon: {
    url: "https://go.hallon.se/t/t?a=1083250335&as=2105825431&t=2&tk=1",
    label: "Hallon",
    network: "Adtraction",
    tracking: true,
  },
  vimla: {
    url: "https://on.vimla.se/t/t?a=1081333617&as=2105825431&t=2&tk=1",
    label: "Vimla",
    network: "Adtraction",
    tracking: true,
    deepLinks: {
      // Vimla pekar själva ut /bestall som sidan med aktuella priser.
      bestall:
        "https://on.vimla.se/t/t?a=1081333617&as=2105825431&t=2&tk=1&url=https%3A%2F%2Fvimla.se%2Fbestall%2F",
    },
  },
  // Comviq spårar via cookie (at_gd) satt vid omdirigeringen, inte via
  // parameter i slutadressen. Djuplänkning fungerar.
  comviq: {
    url: "https://at.to.comviq.se/t/t?a=1864643893&as=2105825431&t=2&tk=1",
    label: "Comviq",
    network: "Adtraction",
    tracking: true,
    deepLinks: {
      abonnemang:
        "https://at.to.comviq.se/t/t?a=1864643893&as=2105825431&t=2&tk=1&url=https%3A%2F%2Fwww.comviq.se%2Fmobilabonnemang",
    },
  },
  saily: { url: "https://saily.com/sv", label: "Saily", network: "TBD", tracking: false },
} satisfies Record<string, Partner>;

export type PartnerKey = keyof typeof partners;

/** Väljer djuplänk om den finns, annars partnerns standardlänk. */
export function affiliateUrl(
  partner: PartnerKey,
  mal?: string,
  etikett?: string
): string {
  const p: Partner = partners[partner];
  const url = (mal && p.deepLinks?.[mal]) || p.url;
  return etikett ? medEtikett(url, p, etikett) : url;
}

/**
 * Fast etikett per sida och knapp ("turkietSnabbval") så att nätverkens
 * rapporter visar vilken länk som gav klicket. Etiketten är densamma för alla
 * besökare, säger inget om personen och sätter inga cookies på Ringa.se.
 * Impact läser subId1, Adtraction epi (måste stå före url-parametern).
 */
function medEtikett(url: string, p: Partner, etikett: string): string {
  if (!/^[A-Za-z0-9]{1,100}$/.test(etikett)) {
    throw new Error(`Ogiltig länketikett "${etikett}" – endast bokstäver a–z och siffror`);
  }
  if (!p.tracking) return url;
  if (p.network === "Impact") {
    return `${url}${url.includes("?") ? "&" : "?"}subId1=${etikett}`;
  }
  if (p.network === "Adtraction") {
    const i = url.indexOf("&url=");
    return i === -1
      ? `${url}&epi=${etikett}`
      : `${url.slice(0, i)}&epi=${etikett}${url.slice(i)}`;
  }
  return url;
}
