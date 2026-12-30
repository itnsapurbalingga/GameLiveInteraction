const params = new URLSearchParams(location.search);
export const config = {
  wsUrl: params.get('ws') || 'wss://example.com/ws',
  token: params.get('token') || '',
  room: params.get('room') || '',
  platform: params.get('platform') || 'generic',
  giftMap: { Rose: 'small', TikTok: 'mid', Galaxy: 'big' },
  cooldownMs: 2000,
  winTarget: 10,
  maxHp: 1000,
  smallDmg: 5,
  midDmg: 20,
  bigDmg: 60,
  heal: 3,
};

if (location.search && typeof history !== 'undefined' && history.replaceState) {
  history.replaceState({}, '', location.pathname);
}