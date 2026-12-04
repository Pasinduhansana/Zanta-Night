export type Performer = {
  name: string;
  slug: string;
  index: string;
  image: string;
  backgroundImage: string;
  line: string;
};

export type Sponsor = {
  name: string;
  role: string;
};

const rawYear = process.env.NEXT_PUBLIC_EVENT_YEAR;
const parsedYear = Number(rawYear);

/**
 * The event year is intentionally configurable and unset by default.
 * When it is not confirmed, the site must never show a live countdown.
 */
export const eventYear: number | null =
  rawYear && Number.isFinite(parsedYear) && parsedYear >= 2026 ? parsedYear : null;

export const EVENT = {
  name: "ZANTA NIGHT",
  wordmark: ["ZANTA", "NIGHT"],
  subtitle: "Food Festival & DJ Party",
  tagline: "FOOD FESTIVAL & DJ PARTY",
  organizer: "ZANTA EVENTS",

  date: {
    month: 12,
    day: 25,
    year: eventYear,
    shortLabel: "DECEMBER 25",
    longLabel: "December 25",
    yearLabel: eventYear ? String(eventYear) : null,
    yearStatus: eventYear ? "CONFIRMED" : "2026",
  },

  time: {
    label: "3:00 PM — 12:00 AM",
    startHour: 15,
    endHour: 24,
  },

  venue: {
    name: "Grand Venue",
    city: null as string | null,
    address: null as string | null,
    confirmed: false,
    statusLabel: "VTA Ground Thalgaswela",
  },

  ticket: {
    category: "General Entry",
    price: 500,
    currency: "LKR",
    priceLabel: "LKR 500",
    /** Price at the gate on the event day (advance/online price stays `price`). */
    gatePrice: 500,
    gatePriceLabel: "LKR 500",
    maxPerOrder: 10,
    /** Total stock available — adjust to the real allocation. */
    capacity: 500,
  },

  /**
   * Payment instructions shown after booking (pay by transfer, upload slip).
   * Fill in the real credentials — leave empty until they are confirmed.
   */
  payment: {
    /** Hours the guest has to upload a slip before the booking expires. */
    windowHours: 48,
    bank: {
      name: process.env.BANK_NAME ?? "",
      branch: process.env.BANK_BRANCH ?? "",
      accountNumber: process.env.BANK_ACCOUNT_NO ?? "",
      mobileNumber: process.env.BANK_MOBILE_NO ?? "",
    },
    wallets: [] as { label: string; number: string }[],
    extraNote: "",
  },

  performers: [
    { name: "YAKEE", slug: "yakee", index: "01", image: "/artists/Yakee.png", backgroundImage: "/images/artist-yakee.svg", line: "Hands in the air" },
    { name: "Mr. Percussion", slug: "mr-percussion", index: "02", image: "/artists/furcussion.png", backgroundImage: "/images/artist-percussion.svg", line: "Rhythm on the decks" },
    { name: "Project M", slug: "project-m", index: "03", image: "/artists/Project M.png", backgroundImage: "/images/artist-project-m.svg", line: "Beyond the signal" },
    { name: "KEETONE", slug: "keetone", index: "04", image: "/artists/keetone.png", backgroundImage: "/images/artist-keetone.svg", line: "Keys after dark" },
  ] satisfies Performer[],

  sponsors: [
    { name: "Pawan Niroshana Photography", role: "Photography" },
    { name: "Dilshan Fireworks", role: "Fireworks" },
    { name: "Madu Car Rental", role: "Transport" },
  ] satisfies Sponsor[],

  images: {
    hero: "/images/hero-bg.svg",
    heroBackground: "/images/hero/background.svg",
    heroArtist: "/artists/Yakee.png",
    heroConsole: "/images/hero/dj-console.svg",
    introCrowd: "/images/intro-crowd.svg",
    food: "/images/exp-food.svg",
    lights: "/images/exp-lights.svg",
    party: "/images/exp-party.svg",
  },

  /** Social links shown in the closing scene and footer. */
  socials: [
    {
      label: "TikTok",
      href: "https://www.tiktok.com/@zanta.night?_r=1&_d=f4310b119gbjgd&sec_uid=MS4wLjABAAAAPiUzfee93xa2jWoznEA9nI-hkq7oZKekWqxigUeWyQUZsU5nHj1hwRp_b-fm2SCY&share_author_id=7706081410213528583&sharer_language=en&source=h5_m&u_code=f6eh2d7kk5hg1m&timestamp=1796026815&user_id=7706081410213528583&sec_user_id=MS4wLjABAAAAPiUzfee93xa2jWoznEA9nI-hkq7oZKekWqxigUeWyQUZsU5nHj1hwRp_b-fm2SCY&item_author_type=1&utm_source=copy&utm_campaign=client_share&utm_medium=android&share_iid=7713414164409108225&share_link_id=d631353b-eee4-4c4c-beb7-14f0c49ba34e&share_app_id=1233&ugbiz_name=ACCOUNT&ug_btm=b8727%2Cb9716&social_share_type=5&enable_checksum=1",
    },
    {
      label: "Instagram",
      href: "https://www.instagram.com/zantanight?evlk=Y3F2dHRjN3Q5amF2",
    },
    {
      label: "Facebook",
      href: "https://www.facebook.com/profile.php?id=61595205879864&mibextid=ZbWKwL",
    },
  ] as { label: string; href: string }[],

  nav: [
    { key: "home", href: "/#home" },
    { key: "lineup", href: "/#lineup" },
    { key: "experience", href: "/#experience" },
    { key: "sponsors", href: "/#sponsors" },
    { key: "tickets", href: "/#tickets" },
  ] as const,
} as const;

/** Countdown target — only exists when the event year is confirmed. */
export function getEventTarget(): Date | null {
  if (!EVENT.date.year) return null;
  return new Date(EVENT.date.year, EVENT.date.month - 1, EVENT.date.day, EVENT.time.startHour, 0, 0);
}

export function bookingHref(quantity = 1): string {
  const q = Math.min(Math.max(quantity, 1), EVENT.ticket.maxPerOrder);
  return `/booking?qty=${q}`;
}

