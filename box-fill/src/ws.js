export class WsClient {
  constructor(config, handlers) {
    this.config = config;
    this.handlers = handlers;
    this.ws = null;
    this.reconnectDelay = 1000;
    this.cooldowns = new Map(); // viewer -> lastTime
    this.shouldRun = true;
    this.gen = 0;
  }
  start() {
    this.shouldRun = true;
    this._connect();
  }
  stop() { this.shouldRun = false; if (this.ws) this.ws.close(); }
  _connect() {
    if (!this.shouldRun) return;
    const url = this.config.wsUrl;
    const myGen = ++this.gen;
    this.handlers.onStatus('connecting');
    let socket;
    try {
      socket = new WebSocket(url);
    } catch (e) {
      this.handlers.onStatus('error');
      this._scheduleReconnect();
      return;
    }
    this.ws = socket;
    socket.onopen = () => {
      if (myGen !== this.gen) return;
      this.reconnectDelay = 1000;
      this.handlers.onStatus('connected');
      if (this.config.token) {
        socket.send(JSON.stringify({ type: 'auth', token: this.config.token, room: this.config.room }));
      }
    };
    socket.onmessage = (ev) => {
      if (myGen !== this.gen) return;
      let data;
      try { data = JSON.parse(ev.data); } catch (e) { return; }
      this._handle(data);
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
  _handle(data) {
    const t = (data.type || data.event || '').toLowerCase();
    if (t.includes('gift')) {
      const name = data.giftName || data.gift || data.name;
      const count = data.count || data.repeatCount || 1;
      const user = data.uniqueId || data.user || data.username || 'anon';
      this.handlers.onGift({ name, count, user });
    } else if (t.includes('chat') || t.includes('comment')) {
      const text = data.comment || data.text || data.message || '';
      const user = data.uniqueId || data.user || data.username || 'anon';
      this.handlers.onChat({ text, user });
    } else if (t.includes('like')) {
      const user = data.uniqueId || data.user || data.username || 'anon';
      this.handlers.onLike({ user });
    }
  }
  canAct(user) {
    const now = Date.now();
    const last = this.cooldowns.get(user) || 0;
    if (now - last < this.config.cooldownMs) return false;
    this.cooldowns.set(user, now);
    return true;
  }
}