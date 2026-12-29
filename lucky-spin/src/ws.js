export class WsClient {
  constructor(config, handlers) { this.config = config; this.handlers = handlers; this.ws = null; this.reconnectDelay = 1000; this.cooldowns = new Map(); this.shouldRun = true; this.gen = 0; }
  start() { this.shouldRun = true; this._connect(); }
  stop() { this.shouldRun = false; if (this.ws) this.ws.close(); }
  _connect() {
    if (!this.shouldRun) return;
    const myGen = ++this.gen;
    this.handlers.onStatus('connecting');
    let socket;
    try { socket = new WebSocket(this.config.wsUrl); } catch (e) { this.handlers.onStatus('error'); this._sched(); return; }
    this.ws = socket;
    socket.onopen = () => { if (myGen !== this.gen) return; this.reconnectDelay = 1000; this.handlers.onStatus('connected'); if (this.config.token) socket.send(JSON.stringify({ type: 'auth', token: this.config.token, room: this.config.room })); };
    socket.onmessage = (ev) => { if (myGen !== this.gen) return; let d; try { d = JSON.parse(ev.data); } catch (e) { return; } this._handle(d); };
    socket.onclose = () => { if (myGen !== this.gen) return; this.handlers.onStatus('disconnected'); this._sched(); };
    socket.onerror = () => { if (myGen !== this.gen) return; this.handlers.onStatus('error'); };
  }
  _sched() { if (!this.shouldRun) return; setTimeout(() => { this.reconnectDelay = Math.min(this.reconnectDelay * 2, 16000); this._connect(); }, this.reconnectDelay); }
  _handle(data) {
    const t = (data.type || data.event || '').toLowerCase();
    if (t.includes('gift')) this.handlers.onGift({ name: data.giftName || data.gift || data.name, count: data.count || data.repeatCount || 1, user: data.uniqueId || data.user || data.username || 'anon' });
    else if (t.includes('chat') || t.includes('comment')) this.handlers.onChat({ text: data.comment || data.text || data.message || '', user: data.uniqueId || data.user || data.username || 'anon' });
    else if (t.includes('like')) this.handlers.onLike({ user: data.uniqueId || data.user || data.username || 'anon' });
  }
  canAct(user) { const now = Date.now(); const last = this.cooldowns.get(user) || 0; if (now - last < this.config.cooldownMs) return false; this.cooldowns.set(user, now); return true; }
}