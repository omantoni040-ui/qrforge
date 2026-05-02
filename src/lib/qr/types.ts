export type QRType = "url" | "wifi" | "contact" | "text";

export interface QRUrlOptions {
  type: "url";
  url: string;
}

export interface QRWifiOptions {
  type: "wifi";
  ssid: string;
  password: string;
  encryption: "WPA" | "WEP" | "nopass";
}

export interface QRContactOptions {
  type: "contact";
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  organization: string;
  title: string;
}

export interface QRTextOptions {
  type: "text";
  text: string;
}

export type QRDataOptions = QRUrlOptions | QRWifiOptions | QRContactOptions | QRTextOptions;

export interface QRStyleOptions {
  fgColor: string;
  bgColor: string;
  size: number;
  level: "L" | "M" | "Q" | "H";
  includeMargin: boolean;
}

export interface QRFrameOptions {
  enabled: boolean;
  text: string;
  style: QRFrameStyle;
}

export type QRFrameStyle =
  | "none"
  | "simple"
  | "rounded"
  | "circle"
  | "box"
  | "banner-top"
  | "banner-bottom"
  | "tag"
  | "badge"
  | "leaf"
  | "diamond"
  | "heart"
  | "star";

export interface QRConfig {
  data: QRDataOptions;
  style: QRStyleOptions;
  frame: QRFrameOptions;
}

export const DEFAULT_STYLE: QRStyleOptions = {
  fgColor: "#000000",
  bgColor: "#FFFFFF",
  size: 256,
  level: "M",
  includeMargin: true,
};

export const DEFAULT_FRAME: QRFrameOptions = {
  enabled: false,
  text: "Scan Me",
  style: "none",
};

export const DEFAULT_CONFIG: QRConfig = {
  data: { type: "url", url: "https://example.com" },
  style: DEFAULT_STYLE,
  frame: DEFAULT_FRAME,
};
