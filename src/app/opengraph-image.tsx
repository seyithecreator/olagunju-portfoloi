import { ImageResponse } from "next/og";

export const alt = "Olagunju Oluwaseyi — Cybersecurity & IT Portfolio";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Social preview card used when a page has no image of its own. */
export default function OpengraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: 72,
        backgroundColor: "#080b09",
        backgroundImage: "radial-gradient(circle at 80% 20%, rgba(166,255,117,0.18), transparent 45%)",
        color: "#f3f7f3",
        fontFamily: "monospace",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ fontSize: 64, fontWeight: 900, color: "#a6ff75" }}>O/</div>
        <div style={{ fontSize: 22, letterSpacing: 4, color: "#a6ff75" }}>PORTFOLIO / NIGERIA</div>
      </div>
      <div style={{ display: "flex", flexDirection: "column" }}>
        <div style={{ fontSize: 84, fontWeight: 900, lineHeight: 1, letterSpacing: -4 }}>OLAGUNJU OLUWASEYI</div>
        <div style={{ fontSize: 40, marginTop: 24, color: "#a6ff75" }}>
          Cybersecurity · IT systems · Web development
        </div>
      </div>
      <div style={{ display: "flex", height: 4, width: 240, background: "#a6ff75" }} />
    </div>,
    size,
  );
}
