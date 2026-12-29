# box-fill

TikTok LIVE interactive game. Grid 10×10, gift mengisi sel, `!bomb` hapus 2 sel, grid penuh = win.

## Setup

1. Deploy folder `box-fill/` ke Vercel/Netlify.
2. Buka URL dengan query params: `?ws=wss://your-euler-stream-url&token=TOKEN&room=ROOM&platform=tiktok`.
3. Di OBS / Mobile Gaming screen share, buka URL sebagai Browser Source (1080×1920).

## Gift mapping

- Rose → +1 sel
- TikTok → +3 sel
- Galaxy → +5 sel
- Chat `!bomb` → hapus 2 sel (cooldown 5s per viewer)

## Platform live

Param `platform`: tiktok (default), twitch, youtube, generic.
