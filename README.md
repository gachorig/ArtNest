# ArtNest

A minimalist virtual gallery application built with Electron, React, TypeScript, and SQLite.

## Project Structure

- **electron/**: Main process and preload scripts.
- **frontend/**: React renderer process.
- **database/**: Database initialization and repositories.
- **assets/**: Static assets.
- **scripts/**: Build and packaging scripts.

## Getting Started

1. **Install Dependencies**
   ```bash
   npm install
   ```
   *(Note: This might already be running in the background)*

2. **Run in Development Mode**
   ```bash
   npm run dev
   ```
   This will launch the Vite server and the Electron app concurrently.

3. **Build and Package**
   ```bash
   npm run build
   npm run package
   ```
   The installer/executable will be in the `release` folder.

## Technologies

- Electron
- React + TypeScript + Vite
- Tailwind CSS
- Framer Motion
- better-sqlite3

## Notes

- The database is stored in `%APPDATA%/artnest/artnest.db`.
- Dark mode is enabled by default.
