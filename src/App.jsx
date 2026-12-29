import { useState, useEffect } from 'react';
import './App.css';

const GAMES = ['animal-run','bomb-runner','bowling-blitz','box-fill','build-battle','castle-defense','circus-juggle','darts','dice-duel','drama-king','fireworks-show','fish-feed','ice-break','kart-chaos','lucky-spin','magnet-fish','mow-grow','musical-chairs','paint-battle','snake-arena','space-race','surf-wave','swim-dash','team-clash','tower-stack','tree-grow','vault-heist','volcano-control','zombie-cabin'];

export default function App() {
  const [profiles, setProfiles] = useState(() => JSON.parse(localStorage.getItem('connProfiles')||'[]'));
  const [active, setActive] = useState(() => localStorage.getItem('activeProfile') || '');
  const [form, setForm] = useState({ name:'', wsUrl:'', token:'', room:'', platform:'generic' });
  const [filter, setFilter] = useState('');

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
      <header><h1>GameLiveInteraction Dashboard</h1></header>
      <section className="profiles">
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
          <button type="submit">Add</button>
        </form>
        <div className="profile-list">
          {profiles.map((p,i)=>(
            <div key={i} className={`profile ${active===p.name?'active':''}`}>
              <span onClick={()=>setActive(p.name)}>{p.name} ({p.platform})</span>
              <button onClick={()=>removeProfile(i)}>x</button>
            </div>
          ))}
        </div>
        <p>Active: {active || 'none'}</p>
      </section>
      <section className="games">
        <h2>Games ({filtered.length})</h2>
        <input placeholder="Filter" value={filter} onChange={e=>setFilter(e.target.value)}/>
        <div className="grid">
          {filtered.map(g=>(
            <div key={g} className="card">
              <h3>{g}</h3>
              <button onClick={()=>launch(g)}>Launch</button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
