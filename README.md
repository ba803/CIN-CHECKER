# FileSure — CIN Checker

Client-side Indian **CIN** (21-character Corporate Identification Number) and **LLPIN** (7-character Limited Liability Partnership Identification Number) validator, structural decoder, and batch exporter.

## Tech Stack

- **Frontend:** React + Vite
- **Styling:** Tailwind CSS v4
- **CSV Parsing:** PapaParse
- **Excel Export:** SheetJS (`xlsx`)
- **Testing:** Vitest

## Getting Started

```bash
npm install
npm run dev
```

## Run Unit Tests

```bash
npm test
```

## Production Build

```bash
npm run build
```

Deploy the generated `dist/` folder to **Vercel** (zero-config) or **GitHub Pages** (set `base: '/<repo-name>/'` in `vite.config.js`).
