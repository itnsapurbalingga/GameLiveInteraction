# Castle Defense — Design Doc
Date: 2026-12-29
Concept: #14 (konsep.md)
Tier: ⭐⭐⭐ Lanjut

## Intent
Benteng dengan HP harus bertahan melawan gelombang musuh. Viewer berpartisipasi dengan gift (archer, catapult, dragon) dan chat `!fire`. Win = bertahan 10 gelombang.

## Goals
- Benteng HP, musuh datang per gelombang (setiap 30 detik).
- Gift: kecil→archer, mid→catapult, besar→dragon (aoe), troll→+10 musuh.
- Chat `!fire` = tembakan manual, Like → +5 HP.
- Win: bertahan 10 gelombang. Lose: HP = 0.

## Non-goals
- Tanpa physics engine kompleks, tanpa multiplayer real-time (state sync via WS sufficient).

## Constraints
- Portrait 1080×1920. Benteng kiri, musuh kanan.

## File structure
```
castle-defense/
  index.html, style.css
  src/config.js, main.js, arena.js, ws.js, effects.js
EOF