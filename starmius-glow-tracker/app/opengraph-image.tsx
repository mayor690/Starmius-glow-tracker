import { ImageResponse } from "next/og";

// One share image for Open Graph (Facebook, LinkedIn, WhatsApp, Telegram, Slack, iMessage,
// Discord) and Twitter/X. Generated at build time, so it needs no runtime work.
export const alt = "Starmius Glow Tracker: your skincare routine, one glow day at a time";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const Star = ({ s, c = "#fff" }: { s: number; c?: string }) => (
  <svg width={s} height={s} viewBox="0 0 512 512">
    <path d="M250 92C262 188 318 242 414 254 318 266 262 320 250 416 238 320 182 266 86 254 182 242 238 188 250 92Z" fill={c} />
    <path d="M388 96C392 124 408 140 436 144 408 148 392 164 388 192 384 164 368 148 340 144 368 140 384 124 388 96Z" fill={c} />
  </svg>
);

export default function OgImage() {
  const pills = ["Routines", "Streaks", "Skin insights", "Shop"];
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: "linear-gradient(135deg, #fbf6f1 0%, #f6e4dc 100%)", fontFamily: "sans-serif", color: "#3b2a26" }}>
        <div style={{ position: "absolute", right: -140, top: -160, width: 640, height: 640, borderRadius: 640, background: "radial-gradient(circle, rgba(201,123,109,.38), rgba(201,123,109,0) 70%)", display: "flex" }} />
        <div style={{ position: "absolute", left: -120, bottom: -200, width: 560, height: 560, borderRadius: 560, background: "radial-gradient(circle, rgba(168,184,160,.35), rgba(168,184,160,0) 70%)", display: "flex" }} />

        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", padding: "0 0 0 84px", width: 760 }}>
          <div style={{ display: "flex", fontSize: 26, letterSpacing: 9, color: "#8a5a4f", fontWeight: 600 }}>STARMIUS</div>
          <div style={{ display: "flex", flexDirection: "column", marginTop: 26, fontSize: 92, lineHeight: 1.02, letterSpacing: -3, fontWeight: 700 }}>
            <span style={{ display: "flex" }}>Glow, <span style={{ color: "#c97b6d", marginLeft: 22 }}>one day</span></span>
            <span style={{ display: "flex" }}>at a time.</span>
          </div>
          <div style={{ display: "flex", marginTop: 28, fontSize: 31, lineHeight: 1.35, color: "#8a5a4f", maxWidth: 640 }}>
            A calm skincare routine tracker that learns what works for your skin.
          </div>
          <div style={{ display: "flex", marginTop: 38 }}>
            {pills.map((p) => (
              <div key={p} style={{ display: "flex", marginRight: 14, padding: "12px 24px", borderRadius: 999, background: "rgba(255,255,255,.75)", border: "2px solid #f3d9d2", fontSize: 24, color: "#3b2a26" }}>{p}</div>
            ))}
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 440 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 320, height: 320, borderRadius: 78, background: "linear-gradient(135deg, #e29a8c 0%, #c97b6d 55%, #a24e3f 100%)", boxShadow: "0 40px 80px rgba(138,90,79,.4)" }}>
            <Star s={250} />
          </div>
        </div>
      </div>
    ),
    size,
  );
}
