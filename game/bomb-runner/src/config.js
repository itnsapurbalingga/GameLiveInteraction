const params = new URLSearchParams(location.search);
export const config = {
  wsUrl: params.get('ws') || 'wss://example.com/ws',
  token: params.get('token') || '',
  room: params.get('room') || '',
  platform: params.get('platform') || 'generic',
  giftMap: { Rose: 'small', TikTok: 'mid', Galaxy: 'big' },
  cooldownMs: 3000,
  winTarget: 10,
  baseTime: 30,
  smallTime: 2,
  bigTime: 10,
};

if (location.search && typeof history !== 'undefined' && history.replaceState) {
  history.replaceState({}, '', location.pathname);
}