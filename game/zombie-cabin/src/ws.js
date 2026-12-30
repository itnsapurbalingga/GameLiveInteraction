export class WsClient {
  constructor(config, handlers) {
    this.config = config;
    this.handlers = handlers;
    this.ws = null;
    this.reconnectDelay = 1000;
    this.cooldowns = new Map();
    this.shouldRun = true;
    this.gen = 0;
    this.platform = (config.platform || 'generic').toLowerCase();
  }
  start() { this.shouldRun = true; this._connect(); }
  stop() { this.shouldRun = false; if (this.ws) this.ws.close(); }
  _connect() {
    if (!this.shouldRun) return;
    const url = this.config.wsUrl;
    const myGen = ++this.gen;
    this.handlers.onStatus('connecting');
    let socket;
    try { socket = new WebSocket(url); }
    catch { this.handlers.onStatus('error'); this._scheduleReconnect(); return; }
    this.ws = socket;
    socket.onopen = () => {
      if (myGen !== this.gen) return;
      this.reconnectDelay = 1000;
      this.handlers.onStatus('connected');
      const auth = this._authPayload();
      if (auth) socket.send(JSON.stringify(auth));
    };
    socket.onmessage = (ev) => {
      if (myGen !== this.gen) return;
      if (typeof ev.data !== 'string' || ev.data.length > 256 * 1024) return;
      let data;
      try { data = JSON.parse(ev.data); } catch { return; }
      try { this._handle(data); } catch { /* ignore malformed payload */ }
    };
    socket.onclose = () => {
      if (myGen !== this.gen) return;
      this.handlers.onStatus('disconnected');
      this._scheduleReconnect();
    };
    socket.onerror = () => {
      if (myGen !== this.gen) return;
      this.handlers.onStatus('error');
    };
  }
  _scheduleReconnect() {
    if (!this.shouldRun) return;
    setTimeout(() => {
      this.reconnectDelay = Math.min(this.reconnectDelay * 2, 16000);
      this._connect();
    }, this.reconnectDelay);
  }
  _authPayload() {
    if (this.platform === 'twitch') {
      return this.config.token ? { type: 'auth', token: this.config.token, channel: this.config.room } : null;
    }
    if (this.platform === 'youtube') {
      return this.config.token ? { type: 'auth', token: this.config.token, videoId: this.config.room } : null;
    }
    return this.config.token ? { type: 'auth', token: this.config.token, room: this.config.room } : null;
  }
  _handle(data) {
    const norm = this._normalize(data);
    if (!norm) return;
    if (norm.type === 'gift') this.handlers.onGift?.(norm.payload);
    else if (norm.type === 'chat') this.handlers.onChat?.(norm.payload);
    else if (norm.type === 'like') this.handlers.onLike?.(norm.payload);
  }
  _cap(v, max = 200) {
    if (v == null) return '';
    const s = String(v);
    return s.length > max ? s.slice(0, max) : s;
  }
  _count(v) {
    const n = Math.floor(Number(v));
    if (!Number.isFinite(n) || n < 1) return 1;
    return Math.min(1000, n);
  }
  _normalize(data) {
    if (!data || typeof data !== 'object' || Array.isArray(data)) return null;
    const t = String(data.type || data.event || data.topic || '').toLowerCase();
    const user = (v) => (v == null ? 'anon' : this._cap(v));
    // TikTok / Euler stream style
    if (this.platform === 'tiktok' || this.platform === 'generic') {
      if (t.includes('gift')) return { type: 'gift', payload: { name: this._cap(data.giftName || data.gift || data.name || ''), count: this._count(data.count || data.repeatCount || 1), user: user(data.uniqueId || data.user || data.username) } };
      if (t.includes('chat') || t.includes('comment')) return { type: 'chat', payload: { text: this._cap(data.comment || data.text || data.message || ''), user: user(data.uniqueId || data.user || data.username) } };
      if (t.includes('like')) return { type: 'like', payload: { user: user(data.uniqueId || data.user || data.username) } };
    }
    // Twitch EventSub style
    if (this.platform === 'twitch') {
      if (t.includes('channel.cheer') || t.includes('gift')) return { type: 'gift', payload: { name: this._cap(data.tier || data.gift || 'cheer'), count: this._count(data.bits || data.count || 1), user: user(data.user_name || data.user) } };
      if (t.includes('channel.chat.message') || t.includes('chat')) return { type: 'chat', payload: { text: this._cap(data.message || data.text || ''), user: user(data.chatter_user_name || data.user) } };
    }
    // YouTube LiveChat style
    if (this.platform === 'youtube') {
      if (t.includes('superchat') || t.includes('gift')) return { type: 'gift', payload: { name: 'superchat', count: this._count(data.amount || 1), user: user(data.author || data.user) } };
      if (t.includes('textmessage') || t.includes('chat')) return { type: 'chat', payload: { text: this._cap(data.text || data.message || ''), user: user(data.author || data.user) } };
    }
    // fallback generic field detection
    if (t.includes('gift')) return { type: 'gift', payload: { name: this._cap(data.giftName || data.gift || data.name || ''), count: this._count(data.count || data.repeatCount || 1), user: user(data.uniqueId || data.user || data.username) } };
    if (t.includes('chat') || t.includes('comment') || t.includes('message')) return { type: 'chat', payload: { text: this._cap(data.comment || data.text || data.message || ''), user: user(data.uniqueId || data.user || data.username) } };
    if (t.includes('like')) return { type: 'like', payload: { user: user(data.uniqueId || data.user || data.username) } };
    return null;
  }
  canAct(user) {
    const now = Date.now();
    const key = String(user || 'anon');
    const last = this.cooldowns.get(key) || 0;
    if (now - last < this.config.cooldownMs) return false;
    this.cooldowns.set(key, now);
    if (this.cooldowns.size > 1000) {
      const first = this.cooldowns.keys().next().value;
      this.cooldowns.delete(first);
    }
    return true;
  }
}
