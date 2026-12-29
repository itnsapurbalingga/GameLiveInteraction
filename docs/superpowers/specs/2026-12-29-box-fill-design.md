# Box Fill — Design Doc

Date: 2026-12-29
Concept: #10 (konsep.md)
Tier: ⭐ Pemula

## Intent & Why

Game interaktif TikTok LIVE portrait: grid 10×10 yang harus diisi penuh oleh viewer
via gift. Tujuan: engagement tinggi, visual jelas, menang cepat (5–15 menit), bisa
dimainkan tanpa gift via chat `!bomb` troll. Win counter memberi sense of progress.

## Goals

- Grid 10×10 terisi penuh → win + reset + counter.
- Gift terkecil (Rose) punya efek visible (1 sel).
- Cooldown per viewer 5 detik (cap pengaruh).
- Bisa dimainkan tanpa gift (chat `!bomb`).
- Gift legend terlihat di layar.
- Deploy-ready ke Vercel/Netlify (URL publik).

## Non-goals

- Tidak ada physics, AI, multi-entity.
- Tidak ada backend sendiri; pakai TikTool/Euler Stream WebSocket langsung dari browser.
- Tidak ada leaderboard global (hanya win counter lokal).

## Anti-goals

- Game tidak boleh crash saat WS putus (reconnect otomatis).
- Tidak boleh freeze UI saat gift spam (debounce/batch).

## Constraints

- Overlay portrait 1080×1920.
- Browser Chrome (OBS Browser Source / Mobile Gaming screen share).
- WebSocket client di browser (TikTool/Euler).
- Cap pengaruh: 1 gift power / 5 detik per viewer.

## Approach

**Random-fill + bomb (Hybrid ringan).** Gift isi sel kosong acak; chat `!bomb`
hapus 2 sel terisi. Alternatif ditolak:
- Directed-fill: butuh UX pilih sel, kompleks, tidak sesuai konsep "sel tertentu".
- Pure fill tanpa bomb: tidak ada troll, chat sepi.

Dipilih karena paling sesuai konsep, implementasi sederhana, chaos-friendly.

## How it works

- Canvas 1080×1920, grid 10×10 cell ~90px, centered, dark bg + grid lines.
- WS client (configurable URL/token) handle: `gift`, `chat`, `like`.
- Gift map: Rose→+1 sel, mid gift→+3 sel, Galaxy→+5 sel. Isi sel kosong acak.
  Jika grid penuh saat isi → trigger win.
- Chat `!bomb` → hapus 2 sel terisi acak. Cooldown per viewer 5s.
- Win: 100 sel terisi → confetti + nama last gifter + win counter +3s → reset grid.
  Win counter persisted localStorage ("Target 10 win").
- Overlay UI: gift legend (kanan), win counter (atas), toast nama pengirim (bawah),
  connection status.
- Audio: pop (fill), boom (bomb), fanfare (win) via Web Audio API, mute toggle.
- Fallback: WS putus → reconnect otomatis + status indicator.

## File structure

```
box-fill/
  index.html
  style.css
  src/
    main.js
    grid.js
    ws.js
    effects.js
    config.js
  assets/
```

## Left to builder

- Nama gift mid (configurable, default "TikTok" gift).
- Warna per gift (default palette).
- Reconnect backoff strategy.
- Confetti implementation (canvas particles, no lib).
- Config via query string / localStorage (WS url, token, room id).
"