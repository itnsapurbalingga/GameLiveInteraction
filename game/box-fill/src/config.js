// Box Fill config
const params = new URLSearchParams(location.search);
export const config = {
  wsUrl: params.get('ws') || 'wss://example.com/ws',
  token: params.get('token') || '',
  room: params.get('room') || '',
  platform: params.get('platform') || 'generic',
  gridCols: 10,
  gridRows: 10,
  cooldownMs: 5000,
  winTarget: 10,
  giftMap: {
    Rose: 1,
    'TikTok': 3,
    Galaxy: 5,
  },
  colors: {
    Rose: '#ff6b9d',
    'TikTok': '#ffd93d',
    Galaxy: '#6bc5ff',
  },
};

if (location.search && typeof history !== 'undefined' && history.replaceState) {
  history.replaceState({}, '', location.pathname);
}