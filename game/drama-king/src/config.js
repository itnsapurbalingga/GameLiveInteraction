const params = new URLSearchParams(location.search);
export const config = {
  wsUrl: params.get('ws') || 'wss://example.com/ws',
  token: params.get('token') || '',
  room: params.get('room') || '',
  platform: params.get('platform') || 'generic',
  giftMap: { Rose: 'small', TikTok: 'mid', Galaxy: 'big', Crown: 'troll' },
  cooldownMs: 1000,
  winTarget: -1, // open-ended, no fixed win
};

if (location.search && typeof history !== 'undefined' && history.replaceState) {
  history.replaceState({}, '', location.pathname);
}