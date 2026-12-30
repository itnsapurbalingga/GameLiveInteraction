const params = new URLSearchParams(location.search);
export const config = {
  wsUrl: params.get('ws') || 'wss://example.com/ws',
  token: params.get('token') || '',
  room: params.get('room') || '',
  platform: params.get('platform') || 'generic',
  giftMap: { Rose: 'small', TikTok: 'mid', Galaxy: 'big' },
  cooldownMs: 3000,
  winTarget: 10,
  targetCoins: 500000,
  policeTime: 120,
  smallCoin: 1000,
  midCoin: 5000,
  bigCoin: 20000,
};

if (location.search && typeof history !== 'undefined' && history.replaceState) {
  history.replaceState({}, '', location.pathname);
}