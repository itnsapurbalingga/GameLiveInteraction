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

## Setup umum

1. Deploy folder game yang diinginkan ke Vercel/Netlify.
2. Buka URL dengan query params: `?ws=wss://your-euler-stream-url&token=TOKEN&room=ROOM`.
3. Di OBS / Mobile Gaming screen share, buka URL sebagai Browser Source (1080×1920).

## Dukungan platform live

Semua game membaca param `platform` dari query string untuk memilih adapter parsing event:

- `?platform=tiktok` (default generic, kompatibel Euler stream)
- `?platform=twitch`
- `?platform=youtube`
- `?platform=generic`

Contoh: `?ws=wss://...&token=TOKEN&room=ROOM&platform=twitch`.

Catatan: Twitch/YouTube memerlukan backend/proxy yang mengirim event ter-normalisasi ke WebSocket; frontend hanya menangani parsing sesuai adapter.
