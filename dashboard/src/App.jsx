import { useState, useEffect } from 'react';
import './App.css';

const GAMES = ['animal-run','bomb-runner','bowling-blitz','box-fill','build-battle','castle-defense','circus-juggle','darts','dice-duel','drama-king','fireworks-show','fish-feed','ice-break','kart-chaos','lucky-spin','magnet-fish','mow-grow','musical-chairs','paint-battle','snake-arena','space-race','surf-wave','swim-dash','team-clash','tower-stack','tree-grow','vault-heist','volcano-control','zombie-cabin'];

export default function App() {
  const [profiles, setProfiles] = useState(() => JSON.parse(localStorage.getItem('connProfiles')||'[]'));
  const [active, setActive] = useState(() => localStorage.getItem('activeProfile') || '');
  const [form, setForm] = useState({ name:'', wsUrl:'', token:'', room:'', platform:'generic' });
  const [filter, setFilter] = useState('');
  const [tab, setTab] = useState('games');

  useEffect(()=>{ localStorage.setItem('connProfiles', JSON.stringify(profiles)); }, [profiles]);
  useEffect(()=>{ localStorage.setItem('activeProfile', active); }, [active]);

  const addProfile = (e) => {
    e.preventDefault();
    if (!form.name) return;
    setProfiles([...profiles, { ...form }]);
    setForm({ name:'', wsUrl:'', token:'', room:'', platform:'generic' });
  };
  const removeProfile = (i) => setProfiles(profiles.filter((_,idx)=>idx!==i));
  const prof = profiles.find(p=>p.name===active);

  const launch = (game) => {
    const p = prof;
    const params = new URLSearchParams();
    if (p) { params.set('ws', p.wsUrl); params.set('token', p.token); params.set('room', p.room); params.set('platform', p.platform); }
    const url = `/game/${game}/index.html?${params.toString()}`;
    window.open(url, '_blank');
  };

  const filtered = GAMES.filter(g=>g.includes(filter.toLowerCase()));

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">🎮 GLI</div>
        <nav>
          <button className={tab==='games'?'active':''} onClick={()=>setTab('games')}>Games</button>
          <button className={tab==='connections'?'active':''} onClick={()=>setTab('connections')}>Connections</button>
        </nav>
        <div className="active-profile">
          <small>Active profile</small>
          <strong>{active || '—'}</strong>
        </div>
      </aside>
      <main>
        {tab==='games' && (
          <section>
            <div className="toolbar">
              <h2>Games</h2>
              <input className="search" placeholder="Search game..." value={filter} onChange={e=>setFilter(e.target.value)}/>
            </div>
            <div className="grid">
              {filtered.map(g=>(
                <div key={g} className="card">
                  <div className="card-icon">{g[0].toUpperCase()}</div>
                  <h3>{g.replace(/-/g,' ')}</h3>
                  <button onClick={()=>launch(g)}>Launch ▶</button>
                </div>
              ))}
            </div>
          </section>
        )}
        {tab==='connections' && (
          <section>
            <h2>Connection Profiles</h2>
            <form onSubmit={addProfile} className="form">
              <input placeholder="Name" value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/>
              <input placeholder="ws URL" value={form.wsUrl} onChange={e=>setForm({...form,wsUrl:e.target.value})}/>
              <input placeholder="token" value={form.token} onChange={e=>setForm({...form,token:e.target.value})}/>
              <input placeholder="room" value={form.room} onChange={e=>setForm({...form,room:e.target.value})}/>
              <select value={form.platform} onChange={e=>setForm({...form,platform:e.target.value})}>
                <option value="generic">generic</option>
                <option value="tiktok">tiktok</option>
                <option value="twitch">twitch</option>
                <option value="youtube">youtube</option>
              </select>
              <button type="submit">Add Profile</button>
            </form>
            <div className="profile-list">
              {profiles.map((p,i)=>(
                <div key={i} className={`profile ${active===p.name?'active':''}`}>
                  <div onClick={()=>setActive(p.name)}>
                    <strong>{p.name}</strong>
                    <small>{p.platform} · {p.room}</small>
                  </div>
                  <button onClick={()=>removeProfile(i)}>✕</button>
                </div>
              ))}
              {profiles.length===0 && <p className="empty">No profiles yet.</p>}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
