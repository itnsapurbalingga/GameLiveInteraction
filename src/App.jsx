import { useEffect, useMemo, useState } from 'react';
import './App.css';

const GAMES = [
  ['animal-run','Race','Lari','#7c5cff'], ['bomb-runner','Action','Kekacauan','#ff6b6b'],
  ['bowling-blitz','Skill','Olahraga','#ffad42'], ['box-fill','Puzzle','Puzzle','#29b6a8'],
  ['build-battle','Creative','Bangunan','#4f86f7'], ['castle-defense','Strategy','Strategi','#8e6cef'],
  ['circus-juggle','Skill','Sirkus','#ec6fa9'], ['darts','Skill','Tepat sasaran','#ef5a6f'],
  ['dice-duel','Party','Kocok dadu','#9a74ff'], ['drama-king','Party','Drama','#f38d68'],
  ['fireworks-show','Event','Perayaan','#5e8ff7'], ['fish-feed','Casual','Santai','#24a7c7'],
  ['ice-break','Party','Kerjasama','#58b9e8'], ['kart-chaos','Race','Balapan','#ff6a55'],
  ['lucky-spin','Party','Keberuntungan','#f2b84b'], ['magnet-fish','Casual','Memancing','#39b6a6'],
  ['mow-grow','Strategy','Pertumbuhan','#65b869'], ['musical-chairs','Party','Musik','#df69a8'],
  ['paint-battle','Creative','Mewarnai','#8f72e8'], ['snake-arena','Action','Arena','#70bd67'],
  ['space-race','Race','Angkasa','#5575ed'], ['surf-wave','Race','Pantai','#25aaca'],
  ['swim-dash','Race','Akuatik','#2879d8'], ['team-clash','Strategy','Tim','#ed7966'],
  ['tower-stack','Skill','Menara','#b47aef'], ['tree-grow','Casual','Menanam','#65a95e'],
  ['vault-heist','Strategy','Misteri','#6d7ae8'], ['volcano-control','Action','Petualangan','#e66b55'],
  ['zombie-cabin','Action','Horor','#9d6bc7'],
].map(([slug, category, name, color]) => ({ slug, category, name, color }));

const platformNames = { generic:'Generic', tiktok:'TikTok', twitch:'Twitch', youtube:'YouTube' };

function Icon({ name, size = 20 }) {
  const paths = {
    grid: <><rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/></>,
    link: <><path d="M10 13a5 5 0 0 0 7.54.54l2-2a5 5 0 0 0-7.07-7.07l-1.15 1.15"/><path d="M14 11a5 5 0 0 0-7.54-.54l-2 2a5 5 0 0 0 7.07 7.07l1.15-1.15"/></>,
    search: <><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></>,
    play: <path d="m8 5 11 7-11 7V5Z"/>,
    plus: <path d="M12 5v14M5 12h14"/>,
    trash: <><path d="M3 6h18M8 6V3h8v3M19 6l-1 15H6L5 6M10 10v7M14 10v7"/></>,
    chevron: <path d="m9 18 6-6-6-6"/>,
    game: <><path d="M8 8h8a6 6 0 0 1 5.2 9l-1 1.7a2.5 2.5 0 0 1-3.8.7L14 17H10l-2.4 2.4a2.5 2.5 0 0 1-3.8-.7l-1-1.7A6 6 0 0 1 8 8Z"/><path d="M8 12v4M6 14h4M16 13h.01M18 15h.01"/></>,
  };
  return <svg className="icon" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

function initials(name) {
  return name ? name.slice(0, 2).toUpperCase() : 'GL';
}

export default function App() {
  const [profiles, setProfiles] = useState(() => {
    try {
      const meta = JSON.parse(localStorage.getItem('connProfiles') || '[]');
      const tokens = JSON.parse(sessionStorage.getItem('connTokens') || '{}');
      return meta.map(p => ({ ...p, token: tokens[p.name] || '' }));
    } catch { return []; }
  });
  const [active, setActive] = useState(() => localStorage.getItem('activeProfile') || '');
  const [form, setForm] = useState({ name:'', wsUrl:'', token:'', room:'', platform:'generic' });
  const [filter, setFilter] = useState('');
  const [category, setCategory] = useState('All');
  const [toast, setToast] = useState('');

  useEffect(() => {
    const meta = profiles.map(({ _token, ...rest }) => rest);
    const tokens = Object.fromEntries(profiles.map(p => [p.name, p.token]));
    localStorage.setItem('connProfiles', JSON.stringify(meta));
    sessionStorage.setItem('connTokens', JSON.stringify(tokens));
  }, [profiles]);
  useEffect(()=>{ localStorage.setItem('activeProfile', active); }, [active]);
  useEffect(() => {
    if (!toast) return;
    const timeout = setTimeout(() => setToast(''), 2600);
    return () => clearTimeout(timeout);
  }, [toast]);

  const addProfile = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    if (profiles.some(p => p.name.toLowerCase() === form.name.trim().toLowerCase())) {
      setToast('Nama profil sudah digunakan');
      return;
    }
    const next = { ...form, name: form.name.trim() };
    setProfiles([...profiles, next]);
    setActive(next.name);
    setForm({ name:'', wsUrl:'', token:'', room:'', platform:'generic' });
    setToast(`Profil "${next.name}" berhasil ditambahkan`);
  };
  const removeProfile = (i) => {
    const removed = profiles[i];
    setProfiles(profiles.filter((_,idx)=>idx!==i));
    if (active === removed.name) setActive('');
    setToast(`Profil "${removed.name}" dihapus`);
  };
  const prof = profiles.find(p=>p.name===active);

  const launch = (game) => {
    const p = prof;
    const params = new URLSearchParams();
    if (p) { params.set('ws', p.wsUrl); params.set('token', p.token); params.set('room', p.room); params.set('platform', p.platform); }
    window.open(`/game/${game}/index.html?${params.toString()}`, '_blank');
    setToast(`Membuka ${game.replaceAll('-', ' ')}`);
  };

  const categories = ['All', ...new Set(GAMES.map(g => g.category))];
  const filtered = useMemo(() => GAMES.filter(g =>
    (category === 'All' || g.category === category) &&
    `${g.slug} ${g.name} ${g.category}`.toLowerCase().includes(filter.toLowerCase())
  ), [category, filter]);
  const scrollToConnections = () => document.querySelector('.connection-panel')?.scrollIntoView({ behavior:'smooth', block:'start' });

  return (
    <div className="dashboard">
      <aside className="sidebar">
        <a className="brand" href="/" aria-label="GameLiveInteraction beranda">
          <span className="brand-mark"><Icon name="game" size={22}/></span>
          <span>Game<span>Live</span></span>
        </a>
        <nav className="nav" aria-label="Navigasi utama">
          <button className="nav-item active" onClick={()=>window.scrollTo({top:0, behavior:'smooth'})}><Icon name="grid"/><span>Games</span></button>
          <button className="nav-item" onClick={scrollToConnections}><Icon name="link"/><span>Connections</span>{profiles.length>0&&<span className="nav-count">{profiles.length}</span>}</button>
        </nav>
        <div className="sidebar-status"><span className={`status-dot ${prof?'connected':''}`}></span><div><small>Status</small><strong>{prof?'Ready to launch':'Not connected'}</strong></div></div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div><p className="eyebrow">LIVE INTERACTION</p><h1>Game Dashboard</h1></div>
          <button className="profile-button" onClick={scrollToConnections}>
            <span className="avatar">{initials(prof?.name || 'Guest')}</span>
            <span className="profile-button-copy"><strong>{prof?.name || 'Guest'}</strong><small>{prof ? platformNames[prof.platform] : 'Belum terhubung'}</small></span>
            <Icon name="chevron" size={16}/>
          </button>
        </header>

        <section className="connection-panel" aria-labelledby="connection-title">
          <div className="section-heading"><div><p className="eyebrow">SETUP</p><h2 id="connection-title">Connection profiles</h2></div><span className="profile-total">{profiles.length} profil</span></div>
          <form onSubmit={addProfile} className="connection-form">
            <label><span>Nama profil</span><input required placeholder="Mis. TikTok Utama" value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></label>
            <label className="wide"><span>WebSocket URL</span><input placeholder="wss://server.example.com" value={form.wsUrl} onChange={e=>setForm({...form,wsUrl:e.target.value})}/></label>
            <label><span>Token</span><input type="password" placeholder="••••••••" value={form.token} onChange={e=>setForm({...form,token:e.target.value})}/></label>
            <label><span>Room ID</span><input placeholder="room-123" value={form.room} onChange={e=>setForm({...form,room:e.target.value})}/></label>
            <label><span>Platform</span><select value={form.platform} onChange={e=>setForm({...form,platform:e.target.value})}><option value="generic">Generic</option><option value="tiktok">TikTok</option><option value="twitch">Twitch</option><option value="youtube">YouTube</option></select></label>
            <button className="add-button" type="submit"><Icon name="plus" size={18}/>Tambah</button>
          </form>
          {profiles.length>0&&(
            <div className="profile-list" role="list">
              {profiles.map((p,i)=>(
                <div key={`${p.name}-${i}`} role="listitem" className={`profile ${active===p.name?'active':''}`} onClick={()=>{setActive(p.name);setToast(`Profil "${p.name}" aktif`)}}>
                  <span className="profile-avatar">{initials(p.name)}</span>
                  <span className="profile-copy"><strong>{p.name}</strong><small>{platformNames[p.platform]} {p.room?`· ${p.room}`:''}</small></span>
                  {active===p.name&&<span className="active-label">Active</span>}
                  <button type="button" className="remove-profile" aria-label={`Hapus ${p.name}`} onClick={(e)=>{e.stopPropagation();removeProfile(i)}}><Icon name="trash" size={16}/></button>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="games-section" aria-labelledby="games-title">
          <div className="games-heading"><div><p className="eyebrow">LIBRARY</p><h2 id="games-title">Choose a game <span>{filtered.length}</span></h2></div><div className="search-box"><Icon name="search" size={18}/><input aria-label="Cari game" placeholder="Cari game..." value={filter} onChange={e=>setFilter(e.target.value)}/></div></div>
          <div className="category-list" role="tablist" aria-label="Kategori game">{categories.map(c=><button key={c} role="tab" aria-selected={category===c} className={category===c?'active':''} onClick={()=>setCategory(c)}>{c}</button>)}</div>
          {filtered.length>0?(
            <div className="game-grid">{filtered.map(game=>(
              <article className="game-card" key={game.slug}>
                <div className="game-art" style={{'--game-color':game.color}}>
                  <div className="art-grid"></div><span className="game-category">{game.category}</span><div className="game-icon"><Icon name="game" size={34}/></div>
                </div>
                <div className="game-info"><div><h3>{game.name}</h3><p>{game.slug.replaceAll('-', ' ')}</p></div><button className="launch-button" onClick={()=>launch(game.slug)} aria-label={`Launch ${game.name}`}><Icon name="play" size={17}/><span>Launch</span></button></div>
              </article>
            ))}</div>
          ):<div className="empty-state"><span><Icon name="search" size={26}/></span><h3>Game tidak ditemukan</h3><p>Coba kata kunci atau kategori lain.</p></div>}
        </section>
      </main>
      {toast&&<div className="toast" role="status"><span>✓</span>{toast}</div>}
    </div>
  );
}
