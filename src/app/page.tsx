'use client';

import React, { useState, useRef, useCallback } from "react";
import { QRCodeSVG } from "qrcode.react";
import {
  dataToString,
  validateQRData,
  COLOR_PRESETS,
  FRAME_STYLES,
  getQRTypeLabel,
  getDefaultFrameText,
} from "@/lib/qr/generator";
import type {
  QRConfig,
  QRDataOptions,
  QRStyleOptions,
  QRFrameOptions,
  QRFrameStyle,
} from "@/lib/qr/types";
import { DEFAULT_STYLE, DEFAULT_FRAME } from "@/lib/qr/types";

type QRType = QRDataOptions["type"];
const QR_TYPES: QRType[] = ["url", "wifi", "contact", "text"];

function getDefaultDataForType(type: QRType): QRDataOptions {
  switch (type) {
    case "url":
      return { type: "url", url: "https://example.com" };
    case "wifi":
      return { type: "wifi", ssid: "", password: "", encryption: "WPA" };
    case "contact":
      return { type: "contact", firstName: "", lastName: "", phone: "", email: "", organization: "", title: "" };
    case "text":
      return { type: "text", text: "" };
    default:
      return { type: "url", url: "" };
  }
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

const labelStyle: React.CSSProperties = {
  display: "block",
  fontSize: "0.85rem",
  fontWeight: 600,
  color: "var(--foreground)",
  marginBottom: "0.5rem",
};

const cardStyle: React.CSSProperties = {
  background: "var(--card)",
  border: "1px solid var(--border)",
  borderRadius: "12px",
  padding: "1.25rem",
};

const cardTitleStyle: React.CSSProperties = {
  fontSize: "1rem",
  fontWeight: 700,
  marginBottom: "1rem",
  color: "var(--foreground)",
};

const inputStyle: React.CSSProperties = {
  width: "100%",
  padding: "0.65rem 0.85rem",
  borderRadius: "8px",
  border: "1px solid var(--border)",
  background: "var(--background)",
  color: "var(--foreground)",
  fontSize: "0.95rem",
  outline: "none",
};

const pillBtnStyle: React.CSSProperties = {
  padding: "0.45rem 1rem",
  borderRadius: "20px",
  border: "1px solid var(--border)",
  background: "var(--background)",
  color: "var(--foreground)",
  fontSize: "0.85rem",
  fontWeight: 500,
  cursor: "pointer",
  transition: "all 0.15s",
};

const activePillStyle: React.CSSProperties = {
  background: "var(--primary)",
  color: "white",
  borderColor: "var(--primary)",
};

const downloadBtnStyle: React.CSSProperties = {
  padding: "0.75rem 1.5rem",
  borderRadius: "10px",
  border: "none",
  background: "var(--primary)",
  color: "white",
  fontWeight: 700,
  fontSize: "0.95rem",
  cursor: "pointer",
  transition: "background 0.15s",
};

export default function Home() {
  const [qrType, setQrType] = useState<QRType>("url");
  const [config, setConfig] = useState<QRConfig>({
    data: { type: "url", url: "https://example.com" },
    style: { ...DEFAULT_STYLE },
    frame: { ...DEFAULT_FRAME },
  });
  const [validationError, setValidationError] = useState<string | null>(null);
  const qrRef = useRef<HTMLDivElement>(null);

  const updateData = useCallback((data: QRDataOptions) => {
    setConfig((prev) => ({ ...prev, data }));
    const result = validateQRData(data);
    setValidationError(result.valid ? null : result.error || null);
  }, []);

  const updateStyle = useCallback((style: Partial<QRStyleOptions>) => {
    setConfig((prev) => ({ ...prev, style: { ...prev.style, ...style } }));
  }, []);

  const updateFrame = useCallback((frame: Partial<QRFrameOptions>) => {
    setConfig((prev) => ({ ...prev, frame: { ...prev.frame, ...frame } }));
  }, []);

  const switchType = useCallback(
    (type: QRType) => {
      setQrType(type);
      const newData = getDefaultDataForType(type);
      updateData(newData);
      updateFrame({ text: getDefaultFrameText(type) });
    },
    [updateData, updateFrame]
  );

  const qrValue = dataToString(config.data);
  const isValid = !validationError && qrValue.trim().length > 0;

  const handleDownload = useCallback(
    (format: "png" | "svg") => {
      if (format === "svg") {
        const svgEl = qrRef.current?.querySelector("svg");
        if (!svgEl) return;
        const svgData = new XMLSerializer().serializeToString(svgEl);
        const blob = new Blob([svgData], { type: "image/svg+xml;charset=utf-8" });
        downloadBlob(blob, `qrforge-${qrType}.svg`);
      } else {
        const svgEl = qrRef.current?.querySelector("svg");
        if (!svgEl) return;
        const svgData = new XMLSerializer().serializeToString(svgEl);
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        const img = new Image();
        const svgBlob = new Blob([svgData], { type: "image/svg+xml;charset=utf-8" });
        const url = URL.createObjectURL(svgBlob);
        img.onload = () => {
          canvas.width = config.style.size * 2;
          canvas.height = config.style.size * 2;
          ctx.fillStyle = config.style.bgColor;
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          canvas.toBlob((blob) => {
            if (blob) downloadBlob(blob, `qrforge-${qrType}.png`);
          });
          URL.revokeObjectURL(url);
        };
        img.src = url;
      }
    },
    [qrType, config.style]
  );

  const wifiData = config.data.type === "wifi" ? config.data : { ssid: "", password: "", encryption: "WPA" as const };
  const contactData = config.data.type === "contact" ? config.data : { firstName: "", lastName: "", phone: "", email: "", organization: "", title: "" };
  const textData = config.data.type === "text" ? config.data : { text: "" };
  const urlData = config.data.type === "url" ? config.data : { url: "" };

  return (
    <main style={{ minHeight: "100vh", padding: "2rem" }}>
      <header style={{ textAlign: "center", marginBottom: "2rem" }}>
        <h1 style={{ fontSize: "2.5rem", fontWeight: 800 }}>
          ⚡ QR<span style={{ color: "var(--primary)" }}>Forge</span>
        </h1>
        <p style={{ color: "var(--muted)", marginTop: "0.5rem" }}>
          Free QR Code Generator • No Signup • Privacy First
        </p>
      </header>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: "2rem",
          maxWidth: "1200px",
          margin: "0 auto",
        }}
      >
        {/* Left Panel — Controls */}
        <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
          {/* QR Type Selector */}
          <div>
            <label style={labelStyle}>QR Type</label>
            <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
              {QR_TYPES.map((type) => (
                <button
                  key={type}
                  onClick={() => switchType(type)}
                  style={{
                    ...pillBtnStyle,
                    ...(qrType === type ? activePillStyle : {}),
                  }}
                >
                  {type === "url" && "🔗 "}
                  {type === "wifi" && "📶 "}
                  {type === "contact" && "👤 "}
                  {type === "text" && "💬 "}
                  {getQRTypeLabel(type)}
                </button>
              ))}
            </div>
          </div>

          {/* Data Input */}
          <div style={cardStyle}>
            <h3 style={cardTitleStyle}>Content</h3>
            {qrType === "url" && (
              <input
                type="url"
                value={urlData.url}
                onChange={(e) => updateData({ type: "url", url: e.target.value })}
                placeholder="https://example.com"
                style={inputStyle}
              />
            )}
            {qrType === "wifi" && (
              <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                <input
                  type="text"
                  value={wifiData.ssid}
                  onChange={(e) =>
                    updateData({ type: "wifi", ssid: e.target.value, password: wifiData.password, encryption: wifiData.encryption })
                  }
                  placeholder="Network name (SSID)"
                  style={inputStyle}
                />
                <input
                  type="text"
                  value={wifiData.password}
                  onChange={(e) =>
                    updateData({ type: "wifi", ssid: wifiData.ssid, password: e.target.value, encryption: wifiData.encryption })
                  }
                  placeholder="Password"
                  style={inputStyle}
                />
                <select
                  value={wifiData.encryption}
                  onChange={(e) =>
                    updateData({ type: "wifi", ssid: wifiData.ssid, password: wifiData.password, encryption: e.target.value as "WPA" | "WEP" | "nopass" })
                  }
                  style={inputStyle}
                >
                  <option value="WPA">WPA/WPA2</option>
                  <option value="WEP">WEP</option>
                  <option value="nopass">Open (No Password)</option>
                </select>
              </div>
            )}
            {qrType === "contact" && (
              <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                <input
                  type="text"
                  value={contactData.firstName}
                  onChange={(e) =>
                    updateData({ type: "contact", firstName: e.target.value, lastName: contactData.lastName, phone: contactData.phone, email: contactData.email, organization: contactData.organization, title: contactData.title })
                  }
                  placeholder="First name *"
                  style={inputStyle}
                />
                <input
                  type="text"
                  value={contactData.lastName}
                  onChange={(e) =>
                    updateData({ type: "contact", firstName: contactData.firstName, lastName: e.target.value, phone: contactData.phone, email: contactData.email, organization: contactData.organization, title: contactData.title })
                  }
                  placeholder="Last name"
                  style={inputStyle}
                />
                <input
                  type="tel"
                  value={contactData.phone}
                  onChange={(e) =>
                    updateData({ type: "contact", firstName: contactData.firstName, lastName: contactData.lastName, phone: e.target.value, email: contactData.email, organization: contactData.organization, title: contactData.title })
                  }
                  placeholder="Phone"
                  style={inputStyle}
                />
                <input
                  type="email"
                  value={contactData.email}
                  onChange={(e) =>
                    updateData({ type: "contact", firstName: contactData.firstName, lastName: contactData.lastName, phone: contactData.phone, email: e.target.value, organization: contactData.organization, title: contactData.title })
                  }
                  placeholder="Email"
                  style={inputStyle}
                />
                <input
                  type="text"
                  value={contactData.organization}
                  onChange={(e) =>
                    updateData({ type: "contact", firstName: contactData.firstName, lastName: contactData.lastName, phone: contactData.phone, email: contactData.email, organization: e.target.value, title: contactData.title })
                  }
                  placeholder="Organization"
                  style={inputStyle}
                />
                <input
                  type="text"
                  value={contactData.title}
                  onChange={(e) =>
                    updateData({ type: "contact", firstName: contactData.firstName, lastName: contactData.lastName, phone: contactData.phone, email: contactData.email, organization: contactData.organization, title: e.target.value })
                  }
                  placeholder="Title"
                  style={inputStyle}
                />
              </div>
            )}
            {qrType === "text" && (
              <textarea
                value={textData.text}
                onChange={(e) => updateData({ type: "text", text: e.target.value })}
                placeholder="Enter any text..."
                rows={4}
                style={{ ...inputStyle, resize: "vertical" }}
              />
            )}
            {validationError && (
              <p style={{ color: "var(--danger)", fontSize: "0.85rem", marginTop: "0.5rem" }}>
                {validationError}
              </p>
            )}
          </div>

          {/* Colors */}
          <div style={cardStyle}>
            <h3 style={cardTitleStyle}>Colors</h3>
            <div style={{ display: "flex", gap: "0.75rem", marginBottom: "1rem", flexWrap: "wrap" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <label style={{ fontSize: "0.85rem", color: "var(--muted)" }}>Foreground</label>
                <input
                  type="color"
                  value={config.style.fgColor}
                  onChange={(e) => updateStyle({ fgColor: e.target.value })}
                  style={{ width: "36px", height: "36px", border: "none", cursor: "pointer", borderRadius: "6px" }}
                />
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <label style={{ fontSize: "0.85rem", color: "var(--muted)" }}>Background</label>
                <input
                  type="color"
                  value={config.style.bgColor}
                  onChange={(e) => updateStyle({ bgColor: e.target.value })}
                  style={{ width: "36px", height: "36px", border: "none", cursor: "pointer", borderRadius: "6px" }}
                />
              </div>
            </div>
            <div>
              <label style={{ fontSize: "0.85rem", color: "var(--muted)", display: "block", marginBottom: "0.5rem" }}>Presets</label>
              <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                {COLOR_PRESETS.map((preset) => (
                  <button
                    key={preset.name}
                    onClick={() => updateStyle({ fgColor: preset.fg, bgColor: preset.bg })}
                    title={preset.name}
                    style={{
                      width: "32px",
                      height: "32px",
                      borderRadius: "50%",
                      border: `3px solid ${config.style.fgColor === preset.fg && config.style.bgColor === preset.bg ? "var(--primary)" : "var(--border)"}`,
                      background: `linear-gradient(135deg, ${preset.fg} 50%, ${preset.bg} 50%)`,
                      cursor: "pointer",
                    }}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Frame */}
          <div style={cardStyle}>
            <h3 style={cardTitleStyle}>Frame</h3>
            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "1rem" }}>
              <label style={{ fontSize: "0.85rem", color: "var(--muted)" }}>Enable Frame</label>
              <button
                onClick={() => updateFrame({ enabled: !config.frame.enabled })}
                style={{
                  width: "48px",
                  height: "26px",
                  borderRadius: "13px",
                  background: config.frame.enabled ? "var(--primary)" : "var(--border)",
                  border: "none",
                  cursor: "pointer",
                  position: "relative",
                  transition: "background 0.2s",
                }}
              >
                <span
                  style={{
                    position: "absolute",
                    top: "3px",
                    left: config.frame.enabled ? "25px" : "3px",
                    width: "20px",
                    height: "20px",
                    borderRadius: "50%",
                    background: "white",
                    transition: "left 0.2s",
                  }}
                />
              </button>
            </div>
            {config.frame.enabled && (
              <>
                <div style={{ marginBottom: "1rem" }}>
                  <input
                    type="text"
                    value={config.frame.text}
                    onChange={(e) => updateFrame({ text: e.target.value })}
                    placeholder="Frame text..."
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label style={{ fontSize: "0.85rem", color: "var(--muted)", display: "block", marginBottom: "0.5rem" }}>Frame Style</label>
                  <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                    {FRAME_STYLES.filter((s) => s !== "none").map((style) => (
                      <button
                        key={style}
                        onClick={() => updateFrame({ style: style as QRFrameStyle })}
                        style={{
                          ...pillBtnStyle,
                          ...(config.frame.style === style ? activePillStyle : {}),
                          fontSize: "0.8rem",
                          padding: "0.35rem 0.75rem",
                        }}
                      >
                        {style}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Right Panel — Preview + Export */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "1.5rem" }}>
          <div style={cardStyle}>
            <h3 style={cardTitleStyle}>Preview</h3>
            <div
              ref={qrRef}
              style={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                padding: "2rem",
                background: "white",
                borderRadius: "12px",
                border: "1px solid var(--border)",
                minHeight: "300px",
              }}
            >
              {isValid ? (
                <div style={{ textAlign: "center" }}>
                  {config.frame.enabled && config.frame.style.includes("top") && (
                    <div style={{
                      background: config.style.fgColor,
                      color: config.style.bgColor,
                      padding: "0.5rem 1rem",
                      borderRadius: "8px 8px 0 0",
                      fontWeight: 700,
                      fontSize: "0.9rem",
                    }}>
                      {config.frame.text}
                    </div>
                  )}
                  <QRCodeSVG
                    value={qrValue}
                    size={config.style.size}
                    bgColor={config.style.bgColor}
                    fgColor={config.style.fgColor}
                    level={config.style.level}
                    includeMargin={config.style.includeMargin}
                  />
                  {config.frame.enabled && config.frame.style.includes("bottom") && (
                    <div style={{
                      background: config.style.fgColor,
                      color: config.style.bgColor,
                      padding: "0.5rem 1rem",
                      borderRadius: "0 0 8px 8px",
                      fontWeight: 700,
                      fontSize: "0.9rem",
                    }}>
                      {config.frame.text}
                    </div>
                  )}
                </div>
              ) : (
                <p style={{ color: "var(--muted)", fontSize: "0.9rem" }}>
                  Enter valid content to generate QR code
                </p>
              )}
            </div>
          </div>

          {/* Quality & Size */}
          <div style={{ ...cardStyle, width: "100%" }}>
            <h3 style={cardTitleStyle}>Quality</h3>
            <div style={{ display: "flex", gap: "1.5rem", flexWrap: "wrap" }}>
              <div>
                <label style={{ fontSize: "0.85rem", color: "var(--muted)", display: "block", marginBottom: "0.5rem" }}>
                  Error Correction
                </label>
                <div style={{ display: "flex", gap: "0.35rem" }}>
                  {(["L", "M", "Q", "H"] as const).map((level) => (
                    <button
                      key={level}
                      onClick={() => updateStyle({ level })}
                      style={{
                        ...pillBtnStyle,
                        ...(config.style.level === level ? activePillStyle : {}),
                      }}
                    >
                      {level}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label style={{ fontSize: "0.85rem", color: "var(--muted)", display: "block", marginBottom: "0.5rem" }}>
                  Size: {config.style.size}px
                </label>
                <input
                  type="range"
                  min={128}
                  max={512}
                  step={32}
                  value={config.style.size}
                  onChange={(e) => updateStyle({ size: Number(e.target.value) })}
                  style={{ width: "150px" }}
                />
              </div>
            </div>
          </div>

          {/* Download */}
          <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", justifyContent: "center" }}>
            <button
              onClick={() => handleDownload("png")}
              disabled={!isValid}
              style={{
                ...downloadBtnStyle,
                opacity: isValid ? 1 : 0.5,
                cursor: isValid ? "pointer" : "not-allowed",
              }}
            >
              ⬇ Download PNG
            </button>
            <button
              onClick={() => handleDownload("svg")}
              disabled={!isValid}
              style={{
                ...downloadBtnStyle,
                background: "var(--card)",
                color: "var(--foreground)",
                border: "1px solid var(--border)",
                opacity: isValid ? 1 : 0.5,
                cursor: isValid ? "pointer" : "not-allowed",
              }}
            >
              ⬇ Download SVG
            </button>
          </div>
        </div>
      </div>

      <footer style={{ textAlign: "center", marginTop: "3rem", padding: "2rem", color: "var(--muted)", fontSize: "0.85rem" }}>
        QRForge — Free & Open Source • No Data Collected • Privacy First
      </footer>
    </main>
  );
}
