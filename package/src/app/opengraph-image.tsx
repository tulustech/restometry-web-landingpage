import { ImageResponse } from "next/og";

export const alt = "Restometry - Workforce & Payroll. Built for Restaurants.";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#FAFBFD",
          padding: "64px 72px",
          borderTop: "14px solid #BF1E2E",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
          <div
            style={{
              width: "56px",
              height: "56px",
              borderRadius: "12px",
              backgroundColor: "#2B3C4E",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#FFFFFF",
              fontSize: "30px",
              fontWeight: 800,
              border: "3px solid #BF1E2E",
            }}
          >
            R
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ fontSize: "32px", fontWeight: 800, color: "#1D2A38" }}>Restometry</span>
            <span
              style={{
                fontSize: "14px",
                fontWeight: 700,
                letterSpacing: "0.14em",
                color: "#BF1E2E",
              }}
            >
              WORKFORCE MANAGEMENT FOR RESTAURANTS
            </span>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px", maxWidth: "960px" }}>
          <div
            style={{
              fontSize: "62px",
              fontWeight: 800,
              lineHeight: 1.08,
              letterSpacing: "-0.03em",
              color: "#1D2A38",
            }}
          >
            Workforce &amp; Payroll. Built for Restaurants.
          </div>
          <div
            style={{
              fontSize: "24px",
              lineHeight: 1.45,
              color: "#4C5D6E",
            }}
          >
            Staff scheduling, timekeeping, payroll preparation, service charge distribution, and
            multi-branch labor cost visibility in development.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "2px solid rgba(43, 60, 78, 0.14)",
            paddingTop: "24px",
            fontSize: "20px",
            color: "#2B3C4E",
            fontWeight: 600,
          }}
        >
          <span>restometry.com</span>
          <span style={{ color: "#BF1E2E" }}>Waitlist Open for Restaurants</span>
        </div>
      </div>
    ),
    { ...size },
  );
}
