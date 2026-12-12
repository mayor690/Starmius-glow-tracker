// Public origin used for absolute Open Graph, Twitter, sitemap and canonical URLs.
// Override with NEXT_PUBLIC_SITE_URL (for example on a custom domain or a preview environment).
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://starmius-glow-tracker.amplify.app").replace(/\/+$/, "");
export const SITE_NAME = "Starmius Glow Tracker";
export const SITE_TAGLINE = "Glow, one day at a time.";
export const SITE_DESCRIPTION = "A calm skincare routine tracker. Build your shelf, tick through your morning and evening steps, journal how your skin feels, and see what actually works for you.";
