const params = new URLSearchParams(location.search);
export const config = {
  wsUrl: params.get('ws') || 'wss://example.com/ws',
  token: params.get('token') || '',
  room: params.get('room') || '',
  platform: params.get('platform') || 'generic',
  animals: [
    { code: 'US', flag: '🇺🇸', name: 'USA', color: '#4a90d9' },
    { code: 'JP', flag: '🇯🇵', name: 'Japan', color: '#e74c3c' },
    { code: 'ID', flag: '🇮🇩', name: 'Indonesia', color: '#e67e22' },
    { code: 'GB', flag: '🇬🇧', name: 'UK', color: '#9b59b6' },
    { code: 'BR', flag: '🇧🇷', name: 'Brazil', color: '#27ae60' },
    { code: 'FR', flag: '🇫🇷', name: 'France', color: '#3498db' },
    { code: 'DE', flag: '🇩🇪', name: 'Germany', color: '#f1c40f' },
    { code: 'AU', flag: '🇦🇺', name: 'Australia', color: '#1abc9c' },
  ],
  giftMap: { Rose: 'small', TikTok: 'mid', Galaxy: 'big' },
  cooldownMs: 3000,
  winTarget: 10,
};

if (location.search && typeof history !== 'undefined' && history.replaceState) {
  history.replaceState({}, '', location.pathname);
}