# GameLiveInteraction

Koleksi game interaktif untuk TikTok LIVE. Setiap folder adalah game mandiri yang bisa di-deploy ke Vercel/Netlify dan dibuka sebagai Browser Source di OBS / Mobile Gaming screen share.

## Daftar game

- animal-run
- bomb-runner
- bowling-blitz
- box-fill
- build-battle
- castle-defense
- circus-juggle
- darts
- dice-duel
- drama-king
- fireworks-show
- fish-feed
- ice-break
- kart-chaos
- lucky-spin
- magnet-fish
- mow-grow
- musical-chairs
- paint-battle
- snake-arena
- space-race
- surf-wave
- swim-dash
- team-clash
- tower-stack
- tree-grow
- vault-heist
- volcano-control
- zombie-cabin

## Dashboard React

Dashboard React tersedia di root repository dan dapat digunakan untuk mencari game, memilih kategori, serta menyimpan profil koneksi live.

```sh
npm install
npm run dev
```

Untuk deployment dashboard, jalankan `npm run build`. Build akan menyertakan halaman game di `dist/game` agar tombol Launch tetap bekerja setelah deployment.

## Setup umum

1. Deploy folder game yang diinginkan ke Vercel/Netlify.
2. Buka URL dengan query params: `?ws=wss://your-euler-stream-url&token=TOKEN&room=ROOM`.
3. Di OBS / Mobile Gaming screen share, buka URL sebagai Browser Source (1080×1920).

## Deployment

Dashboard dikembalikan sebagai situs statis via Vite (`npm run build`, output `dist`). Folder `game/` (29 game mandiri) disalin ke `dist/game` oleh plugin Vite, sehingga tombol Launch di dashboard mengarahkan ke `/game/<slug>/index.html`.

Platform yang didukung: **Vercel** atau **Netlify** (hosting statis). File konfigurasi sudah ada: `vercel.json` dan `netlify.toml`.

### Vercel

1. Impor repository ke Vercel (GitHub/GitLab).
2. Framework preset: Vite. Build command: `npm run build`. Output directory: `dist`.
3. Deploy. Dashboard tersedia di `/`; game dapat diluncurkan di `/game/<slug>/index.html`.

### Netlify

1. Impor repository ke Netlify.
2. Build command: `npm run build`. Publish directory: `dist`.
3. Deploy. SPA fallback diarahkan ke `/index.html`; file yang sudah ada (termasuk `/game/*` dan `/assets/*`) tetap dilayani langsung.

### Verifikasi build lokal

```sh
npm install
npm run build
ls dist/game        # 29 folder game, termasuk kart-chaos
```

### Catatan untuk produksi

- Ganti `ws`/WebSocket URL pada profil koneksi dashboard dengan server live produksi.
- `dist` tidak di-commit (gitignore). Build dijalankan pada platform deployment.
- Untuk deploy ke produksi, perlu kredensial akses project Vercel/Netlify dan target domain yang ditentukan.

## Dukungan platform live

Semua game membaca param `platform` dari query string untuk memilih adapter parsing event:

- `?platform=tiktok` (default generic, kompatibel Euler stream)
- `?platform=twitch`
- `?platform=youtube`
- `?platform=generic`

Contoh: `?ws=wss://...&token=TOKEN&room=ROOM&platform=twitch`.

Catatan: Twitch/YouTube memerlukan backend/proxy yang mengirim event ter-normalisasi ke WebSocket; frontend hanya menangani parsing sesuai adapter.
