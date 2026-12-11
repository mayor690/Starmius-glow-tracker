// The Starmius skincare collection store. One place to change the URL.
export const STORE_URL = "https://starmius.starmius.workers.dev";

/** Store link tagged with where in the app the visit came from. */
export const storeHref = (source: string) =>
  `${STORE_URL}/?utm_source=glow-tracker&utm_medium=app&utm_campaign=${encodeURIComponent(source)}`;

export const STORE_PERKS = [
  { icon: "wallet", title: "Pay your way", body: "Card, bank transfer, USDC or USDT. Your delivery fee is shown before you pay." },
  { icon: "truck", title: "Delivery across Nigeria", body: "Choose what you want, tick only the items to pay for today." },
  { icon: "today", title: "Track every order", body: "Follow it from payment to your door." },
  { icon: "chat", title: "Real people on chat", body: "Message the team on WhatsApp or Telegram any time." },
] as const;
