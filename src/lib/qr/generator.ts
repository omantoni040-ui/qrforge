import type {
  QRDataOptions,
  QRWifiOptions,
  QRContactOptions,
} from "./types";

export function generateWifiString(options: QRWifiOptions): string {
  const { ssid, password, encryption } = options;
  const escape = (s: string) => s.replace(/[;,:]/g, "\\$&");
  return `WIFI:T:${encryption};S:${escape(ssid)};P:${escape(password)};;`;
}

export function generateVCardString(options: QRContactOptions): string {
  const { firstName, lastName, phone, email, organization, title } = options;
  const lines = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `N:${lastName};${firstName};;;`,
    `FN:${firstName} ${lastName}`.trim(),
  ];
  if (phone) lines.push(`TEL:${phone}`);
  if (email) lines.push(`EMAIL:${email}`);
  if (organization) lines.push(`ORG:${organization}`);
  if (title) lines.push(`TITLE:${title}`);
  lines.push("END:VCARD");
  return lines.join("\r\n");
}

export function dataToString(data: QRDataOptions): string {
  switch (data.type) {
    case "url":
      return data.url;
    case "wifi":
      return generateWifiString(data);
    case "contact":
      return generateVCardString(data);
    case "text":
      return data.text;
    default:
      return "";
  }
}

export const FRAME_STYLES = [
  "none",
  "simple",
  "rounded",
  "circle",
  "box",
  "banner-top",
  "banner-bottom",
  "tag",
  "badge",
  "leaf",
  "diamond",
  "heart",
  "star",
] as const;

export const COLOR_PRESETS = [
  { name: "Classic", fg: "#000000", bg: "#FFFFFF" },
  { name: "Ocean", fg: "#1E40AF", bg: "#EFF6FF" },
  { name: "Forest", fg: "#166534", bg: "#F0FDF4" },
  { name: "Sunset", fg: "#C2410C", bg: "#FFF7ED" },
  { name: "Purple", fg: "#7C3AED", bg: "#F5F3FF" },
  { name: "Rose", fg: "#BE123C", bg: "#FFF1F2" },
  { name: "Teal", fg: "#0D9488", bg: "#F0FDFA" },
  { name: "Gold", fg: "#A16207", bg: "#FEFCE8" },
  { name: "Slate", fg: "#334155", bg: "#F8FAFC" },
  { name: "Emerald", fg: "#047857", bg: "#ECFDF5" },
] as const;

export function validateQRData(data: QRDataOptions): { valid: boolean; error?: string } {
  switch (data.type) {
    case "url":
      if (!data.url.trim()) return { valid: false, error: "URL is required" };
      try {
        new URL(data.url);
        return { valid: true };
      } catch {
        return { valid: false, error: "Invalid URL format" };
      }
    case "wifi":
      if (!data.ssid.trim()) return { valid: false, error: "SSID is required" };
      if (!data.password.trim()) return { valid: false, error: "Password is required" };
      return { valid: true };
    case "contact":
      if (!data.firstName.trim()) return { valid: false, error: "First name is required" };
      return { valid: true };
    case "text":
      if (!data.text.trim()) return { valid: false, error: "Text is required" };
      return { valid: true };
    default:
      return { valid: false, error: "Unknown QR type" };
  }
}

export function getQRTypeLabel(type: QRDataOptions["type"]): string {
  switch (type) {
    case "url": return "URL";
    case "wifi": return "WiFi";
    case "contact": return "Contact";
    case "text": return "Text";
    default: return "Unknown";
  }
}

export function getDefaultFrameText(type: QRDataOptions["type"]): string {
  switch (type) {
    case "url": return "Visit Website";
    case "wifi": return "Connect to WiFi";
    case "contact": return "Save Contact";
    case "text": return "Scan to Read";
    default: return "Scan Me";
  }
}
