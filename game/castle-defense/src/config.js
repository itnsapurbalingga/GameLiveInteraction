const params = new URLSearchParams(location.search);
export const config = {
  wsUrl: params.get('ws') || 'wss://example.com/ws',
  token: params.get('token') || '',
  room: params.get('room') || '',
  platform: params.get('platform') || 'generic',
  giftMap: { Rose: 'small', TikTok: 'mid', Galaxy: 'big', 'Crown': 'troll' },
  cooldownMs: 2000,
  winTarget: 10,
  initialHP: 1000,
  waveInterval: 30000, // 30 seconds
  smallDmg: 10, midDmg: 30, bigDmg: 80, trollAdd: 10,
  smallHP: 50, midHP: 20, bigHP: 80, trollHP: 50,
};

if (location.search && typeof history !== 'undefined' && history.replaceState) {
  history.replaceState({}, '', location.pathname);
}