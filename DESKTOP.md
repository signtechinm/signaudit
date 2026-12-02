# SignTech macOS App

Build the direct-install app with `npm run build:desktop`. The DMG and ZIP are
written to `dist/`. Open the DMG and drag SignTech into Applications.

The app starts and stops its private Next.js server automatically. PostgreSQL,
configured in `.env`, must still be running. Unsigned local builds may require
one-time approval in System Settings > Privacy & Security. Developer ID signing
and notarization remove that warning without publishing through the App Store.
