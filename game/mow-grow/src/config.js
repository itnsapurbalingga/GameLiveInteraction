const params = new URLSearchParams(location.search);
export const config = {
  wsUrl: params.get('ws') || 'wss://example.com/ws',
  token: params.get('token') || '',
  room: params.get('room') || '',
  platform: params.get('platform') || 'generic',
  giftMap: { Rose: 'trimmer', TikTok: 'mower', Galaxy: 'tractor' },
  trollGift: 'Rose2',
  cooldownMs: 3000,
  winTarget: 10,
  cols: 24, rows: 32,
};

if (location.search && typeof history !== 'undefined' && history.replaceState) {
  history.replaceState({}, '', location.pathname);
}