# QRForge

Free QR code generator with custom colors, frames, and multiple types. No signup, no backend — QR codes stay in your browser.

## Features

- **Multiple QR types:** URL, WiFi, Contact (vCard), Plain Text
- **Custom colors:** foreground, background, dot style, corner style
- **Frame templates:** 10+ built-in frames with customizable text
- **Live preview:** instant QR generation as you type
- **Export:** download as PNG or SVG
- **Privacy-first:** no data sent to any server
- **Responsive:** works on desktop and mobile

## Quick Start

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## QR Types

| Type | Use Case |
|------|----------|
| URL | Website links, social profiles |
| WiFi | Share WiFi password |
| Contact | vCard contact info |
| Text | Any plain text message |

## Tech Stack

- Next.js 15 + TypeScript
- qrcode.react (QR rendering)
- Tailwind CSS (styling)
- Vitest (testing)

## License

MIT
