# Android MD Builder

A client-side React + Vite + TypeScript web application wrapped in a thin Kotlin Android Studio plugin shell (`JBCefBrowser`) for generating consistent, AI-ready Android project documentation (`AGENTS.md`, `docs/*.md`, `android-md.json`).

## Repository Layout
- `web/` — Standalone React + Vite + TypeScript web app (works in any browser)
- `plugin/` — Thin Kotlin IntelliJ Platform / Android Studio plugin shell
- `.github/workflows/build-plugin.yml` — Automated CI build for the installable plugin ZIP

## Quick Start (Local)
### 1. Run the Web App in Chrome
```bash
cd web
npm install
npm run dev
```

### 2. Run Inside Android Studio (Live Dev Mode)
With `npm run dev` running in `web/`:
```bash
cd plugin
./gradlew runIde -Dmdbuilder.dev=true
```

### 3. Build the Installable Plugin ZIP
```bash
cd plugin
./gradlew buildPlugin
```
The ZIP will be generated at `plugin/build/distributions/`.
