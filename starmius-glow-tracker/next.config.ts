import type { NextConfig } from "next";
// `aws amplifygen3 local run` and each Amplify deployment set these two variables.
// Passing them through `env` inlines them into the browser bundle. The publishable
// key is safe to expose: it only grants the `anon` role, and RLS still applies.
const config: NextConfig = {
  env: {
    AMPLIFY_BACKEND_URL: process.env.AMPLIFY_BACKEND_URL,
    AMPLIFY_BACKEND_PUBLISHABLE_KEY: process.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY,
  },
};
export default config;
