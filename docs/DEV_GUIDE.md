# Developer Guide — GameLiveInteraction

## Struktur repo

```
GameLiveInteraction/
├── game/<name>/          # setiap game mandiri (index.html, src/, style.css, assets/)
├── dashboard/            # Vite + React dashboard
├── docs/                 # dokumentasi
└── README.md
```

## Menjalankan dashboard

```bash
cd dashboard
npm install
npm run dev
```

## Menambah game baru

1. Duplikasi folder `game/box-fill/` ke `game/<nama>/`.
2. Sesuaikan `src/config.js` (grid, giftMap, dll).
3. Tambahkan nama ke array `GAMES` di `dashboard/src/App.jsx`.
4. Buat `README.md`.

## Kontrak event (ws.js)

`WsClient` memancarkan:
- `onGift({ name, count, user })`
- `onChat({ text, user })`
- `onLike({ user })`
- `onStatus(status)`

Platform dipilih via `config.platform`: tiktok/generic, twitch, youtube.

## Deploy

Deploy folder game ke Vercel/Netlify. Dashboard deploy terpisah (Vite build).

## Commit & push

```bash
git add -A && git commit -m "..." && git push
```
