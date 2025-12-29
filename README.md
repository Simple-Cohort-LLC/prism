# Prism

A word search game where you create puzzles from themes, solve them, and mint as NFTs on Base.

![Screenshot 1](./screenshots/screenshot1.jpg)
![Screenshot 2](./screenshots/screenshot2.jpg)

## Backend

This app requires a backend server that provides:
- `POST /words` — AI-powered word generation from themes
- `GET/POST /prism-games` — Game history storage
- `POST /words-image/:id` — Puzzle image generation + IPFS upload

You'll need to build and host your own backend implementing these endpoints.

## Setup

```bash
npm install
```

Create a `.env` file pointing to your backend:

```
EXPO_PUBLIC_API_URL=your_api_url
EXPO_PUBLIC_API_KEY=your_api_key
```

## Run

```bash
npx expo start
```

Scan the QR code with Expo Go (iOS/Android) or press `i` for iOS simulator.
