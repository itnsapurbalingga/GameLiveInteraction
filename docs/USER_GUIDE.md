# User Guide — GameLiveInteraction

## Cara pakai game

1. Buka dashboard, buat profil koneksi (ws URL, token, room, platform).
2. Pilih profil aktif.
3. Klik Launch pada game yang diinginkan — terbuka tab baru dengan config.

## Parameter URL

`?ws=...&token=...&room=...&platform=tiktok|twitch|youtube|generic`

## OBS Browser Source

- Resolusi: 1080×1920 (portrait).
- URL dengan query params.

## Platform

- TikTok: gunakan Euler stream WebSocket.
- Twitch/YouTube: butuh backend/proxy yang mengirim event ter-normalisasi ke WebSocket.
EOF