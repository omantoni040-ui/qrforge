import { describe, it, expect } from "vitest";
import {
  generateWifiString,
  generateVCardString,
  dataToString,
  validateQRData,
  getQRTypeLabel,
  getDefaultFrameText,
  COLOR_PRESETS,
  FRAME_STYLES,
} from "./generator";
import type { QRDataOptions } from "./types";

describe("generateWifiString", () => {
  it("generates WPA WiFi string", () => {
    const result = generateWifiString({
      type: "wifi",
      ssid: "MyNetwork",
      password: "pass123",
      encryption: "WPA",
    });
    expect(result).toBe("WIFI:T:WPA;S:MyNetwork;P:pass123;;");
  });

  it("generates WEP WiFi string", () => {
    const result = generateWifiString({
      type: "wifi",
      ssid: "OldNetwork",
      password: "wepkey",
      encryption: "WEP",
    });
    expect(result).toBe("WIFI:T:WEP;S:OldNetwork;P:wepkey;;");
  });

  it("generates open WiFi string", () => {
    const result = generateWifiString({
      type: "wifi",
      ssid: "FreeWiFi",
      password: "",
      encryption: "nopass",
    });
    expect(result).toBe("WIFI:T:nopass;S:FreeWiFi;P:;;");
  });

  it("escapes special characters in SSID", () => {
    const result = generateWifiString({
      type: "wifi",
      ssid: "Network;Name",
      password: "pass",
      encryption: "WPA",
    });
    expect(result).toContain("\\;");
  });
});

describe("generateVCardString", () => {
  it("generates basic vCard", () => {
    const result = generateVCardString({
      type: "contact",
      firstName: "John",
      lastName: "Doe",
      phone: "+1234567890",
      email: "john@example.com",
      organization: "Acme Inc",
      title: "Developer",
    });
    expect(result).toContain("BEGIN:VCARD");
    expect(result).toContain("VERSION:3.0");
    expect(result).toContain("N:Doe;John;;;");
    expect(result).toContain("FN:John Doe");
    expect(result).toContain("TEL:+1234567890");
    expect(result).toContain("EMAIL:john@example.com");
    expect(result).toContain("ORG:Acme Inc");
    expect(result).toContain("TITLE:Developer");
    expect(result).toContain("END:VCARD");
  });

  it("generates vCard with minimal fields", () => {
    const result = generateVCardString({
      type: "contact",
      firstName: "Jane",
      lastName: "",
      phone: "",
      email: "",
      organization: "",
      title: "",
    });
    expect(result).toContain("FN:Jane");
    expect(result).not.toContain("TEL:");
    expect(result).not.toContain("EMAIL:");
  });
});

describe("dataToString", () => {
  it("returns URL string for url type", () => {
    const data: QRDataOptions = { type: "url", url: "https://example.com" };
    expect(dataToString(data)).toBe("https://example.com");
  });

  it("returns WiFi string for wifi type", () => {
    const data: QRDataOptions = {
      type: "wifi",
      ssid: "Test",
      password: "pass",
      encryption: "WPA",
    };
    expect(dataToString(data)).toContain("WIFI:T:WPA");
  });

  it("returns vCard string for contact type", () => {
    const data: QRDataOptions = {
      type: "contact",
      firstName: "Test",
      lastName: "User",
      phone: "",
      email: "",
      organization: "",
      title: "",
    };
    expect(dataToString(data)).toContain("BEGIN:VCARD");
  });

  it("returns text string for text type", () => {
    const data: QRDataOptions = { type: "text", text: "Hello World" };
    expect(dataToString(data)).toBe("Hello World");
  });
});

describe("validateQRData", () => {
  it("validates valid URL", () => {
    const result = validateQRData({ type: "url", url: "https://example.com" });
    expect(result.valid).toBe(true);
  });

  it("rejects empty URL", () => {
    const result = validateQRData({ type: "url", url: "" });
    expect(result.valid).toBe(false);
    expect(result.error).toContain("URL is required");
  });

  it("rejects invalid URL", () => {
    const result = validateQRData({ type: "url", url: "not-a-url" });
    expect(result.valid).toBe(false);
    expect(result.error).toContain("Invalid URL");
  });

  it("validates valid WiFi", () => {
    const result = validateQRData({
      type: "wifi",
      ssid: "MyNet",
      password: "pass",
      encryption: "WPA",
    });
    expect(result.valid).toBe(true);
  });

  it("rejects empty WiFi SSID", () => {
    const result = validateQRData({
      type: "wifi",
      ssid: "",
      password: "pass",
      encryption: "WPA",
    });
    expect(result.valid).toBe(false);
  });

  it("validates valid contact", () => {
    const result = validateQRData({
      type: "contact",
      firstName: "John",
      lastName: "",
      phone: "",
      email: "",
      organization: "",
      title: "",
    });
    expect(result.valid).toBe(true);
  });

  it("rejects empty contact first name", () => {
    const result = validateQRData({
      type: "contact",
      firstName: "",
      lastName: "",
      phone: "",
      email: "",
      organization: "",
      title: "",
    });
    expect(result.valid).toBe(false);
  });

  it("validates valid text", () => {
    const result = validateQRData({ type: "text", text: "Hello" });
    expect(result.valid).toBe(true);
  });

  it("rejects empty text", () => {
    const result = validateQRData({ type: "text", text: "" });
    expect(result.valid).toBe(false);
  });
});

describe("getQRTypeLabel", () => {
  it("returns correct labels", () => {
    expect(getQRTypeLabel("url")).toBe("URL");
    expect(getQRTypeLabel("wifi")).toBe("WiFi");
    expect(getQRTypeLabel("contact")).toBe("Contact");
    expect(getQRTypeLabel("text")).toBe("Text");
  });
});

describe("getDefaultFrameText", () => {
  it("returns appropriate frame text for each type", () => {
    expect(getDefaultFrameText("url")).toBe("Visit Website");
    expect(getDefaultFrameText("wifi")).toBe("Connect to WiFi");
    expect(getDefaultFrameText("contact")).toBe("Save Contact");
    expect(getDefaultFrameText("text")).toBe("Scan to Read");
  });
});

describe("constants", () => {
  it("has color presets", () => {
    expect(COLOR_PRESETS.length).toBeGreaterThan(0);
    COLOR_PRESETS.forEach((preset) => {
      expect(preset.name).toBeTruthy();
      expect(preset.fg).toMatch(/^#[0-9A-Fa-f]{6}$/);
      expect(preset.bg).toMatch(/^#[0-9A-Fa-f]{6}$/);
    });
  });

  it("has frame styles", () => {
    expect(FRAME_STYLES.length).toBeGreaterThan(0);
    expect(FRAME_STYLES).toContain("none");
    expect(FRAME_STYLES).toContain("simple");
  });
});
