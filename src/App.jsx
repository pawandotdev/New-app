import { useState, useEffect } from "react";

/* ---------- helpers ---------- */
const useStore = (key, init) => {
  const [v, setV] = useState(() => {
    try { const s = localStorage.getItem("lb_" + key); return s ? JSON.parse(s) : init; } catch { return init; }
  });
  useEffect(() => { try { localStorage.setItem("lb_" + key, JSON.stringify(v)); } catch {} }, [key, v]);
  return [v, setV];
};
const DAY = 864e5;
const iso = (d) => new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
const parse = (s) => new Date(s + "T00:00:00");
const add = (s, n) => iso(new Date(parse(s).getTime() + n * DAY));
const diff = (a, b) => Math.round((parse(a) - parse(b)) / DAY);
const today = () => iso(new Date());
const uid = () => Math.random().toString(36).slice(2, 9);

function useCycle(cfg) {
  const { last, len, plen } = cfg;
  const starts = last ? Array.from({ length: 8 }, (_, i) => add(last, i * len)) : [];
  const next = starts.find((s) => diff(s, today()) >= 0);
  const phaseOf = (d) => {
    for (const s of starts) {
      const o = diff(d, s);
      if (o >= 0 && o < plen) return "period";
      if (o === len - 14) return "ovulation";
      if (o >= len - 18 && o <= len - 13) return "fertile";
    }
    for (const s of starts) { const o = diff(add(s, len), d); if (o >= 0 && o < 0) return ""; }
    return "";
  };
  const fullPhase = (d) => {
    const p = phaseOf(d); if (p) return p;
    const prev = [...starts].reverse().find((s) => diff(d, s) >= 0);
    if (!prev) return "";
    return diff(d, prev) > len - 5 ? "pms" : "normal";
  };
  return { starts, next, phaseOf: fullPhase, daysLeft: next ? diff(next, today()) : null };
}

const PHASE = {
  period: { label: "Period", color: "#E8578A", tip: "Warm tea, a heating pad, her favourite comfort food. Do the chores without being asked." },
  fertile: { label: "Fertile window", color: "#F5B94E", tip: "Energy is high. Plan a fun date or a walk together." },
  ovulation: { label: "Ovulation", color: "#F29A3D", tip: "Peak energy and mood. Great day for a surprise outing." },
  pms: { label: "PMS days", color: "#8E6BD8", tip: "Mood swings are real. Be patient, listen more, bring chocolate." },
  normal: { label: "Regular days", color: "#5BC0A5", tip: "Good time to plan something sweet together." },
  "": { label: "Set up your cycle", color: "#B9A9C6", tip: "Add the last period start date in the Calendar page." },
};

/* ---------- styles ---------- */
const css = `
@import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600;9..144,800&family=Nunito:wght@400;600;700&display=swap');
:root{--bg:#FBF3FA;--ink:#3B1F4A;--soft:#7A6585;--rose:#E8578A;--mint:#5BC0A5;--card:#fff;--line:#EBDDF0}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font-family:Nunito,system-ui,sans-serif}
h1,h2,h3{font-family:Fraunces,serif;margin:0 0 .4em}h1{font-size:2.2rem;font-weight:800}h2{font-size:1.6rem}
.app{display:flex;min-height:100vh}.side{width:220px;padding:20px 14px;border-right:1px solid var(--line);position:sticky;top:0;height:100vh;background:#fff}
.logo{font-family:Fraunces,serif;font-weight:800;font-size:1.5rem;color:var(--rose);padding:0 10px 18px}
.nav button{display:flex;gap:10px;align-items:center;width:100%;text-align:left;border:0;background:none;padding:10px 12px;border-radius:12px;font:600 .95rem Nunito;color:var(--soft);cursor:pointer}
.nav button:hover{background:var(--bg)}.nav button.on{background:var(--ink);color:#fff}
.main{flex:1;padding:28px;max-width:900px;margin:0 auto;width:100%}
.card{background:var(--card);border:1px solid var(--line);border-radius:20px;padding:20px;margin-bottom:16px}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px}
.btn{background:var(--rose);color:#fff;border:0;border-radius:12px;padding:10px 18px;font:700 .95rem Nunito;cursor:pointer}
.btn.alt{background:var(--bg);color:var(--ink);border:1px solid var(--line)}.btn:focus-visible,input:focus-visible,textarea:focus-visible,select:focus-visible,.nav button:focus-visible{outline:3px solid var(--mint);outline-offset:2px}
input,textarea,select{width:100%;padding:10px 12px;border:1px solid var(--line);border-radius:12px;font:inherit;background:#fff;color:var(--ink);margin-bottom:10px}
.row{display:flex;gap:10px;flex-wrap:wrap;align-items:center}.row>*{flex:1;min-width:120px}
.big{font-family:Fraunces,serif;font-size:3.6rem;font-weight:800;line-height:1}
.muted{color:var(--soft)}.pill{display:inline-block;padding:4px 12px;border-radius:99px;color:#fff;font-weight:700;font-size:.85rem}
.cal{display:grid;grid-template-columns:repeat(7,1fr);gap:6px}.cal div{aspect-ratio:1;display:flex;align-items:center;justify-content:center;border-radius:12px;font-weight:600;font-size:.9rem}
.cal .h{aspect-ratio:auto;color:var(--soft);font-size:.8rem}
.del{background:none;border:0;color:var(--soft);cursor:pointer;font-size:1.1rem}
.ad{border:2px dashed var(--line);border-radius:16px;text-align:center;padding:18px;color:var(--soft);font-size:.85rem;margin:16px 0}
.land{max-width:920px;margin:0 auto;padding:20px}.top{padding:6px 0 30px;flex-wrap:nowrap}
.hero{padding:30px 0 40px}.hero h1{font-size:clamp(2.4rem,7vw,4rem);line-height:1.05;max-width:12em}
.hero p{max-width:34em}.authbox{max-width:420px;margin:0 auto 24px}
.tabs{display:none}
@media(max-width:760px){.side{display:none}.tabs{display:flex;position:fixed;bottom:0;left:0;right:0;background:#fff;border-top:1px solid var(--line);overflow-x:auto;z-index:9;padding:6px}
.tabs button{flex:0 0 auto;border:0;background:none;padding:8px 12px;font:700 .8rem Nunito;color:var(--soft);border-radius:10px}.tabs button.on{background:var(--ink);color:#fff}
.main{padding:18px 16px 90px}h1{font-size:1.8rem}}
@media(prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important}}
`;

/* Replace the inner content with your AdSense <ins> tag once approved */
const Ad = ({ slot = "AD SLOT" }) => <div className="ad" aria-label="Advertisement">Advertisement · {slot}</div>;

const PAGES = [
  ["home", "🏠", "Home"], ["calendar", "📅", "Cycle Calendar"], ["care", "💝", "Care for Her"],
  ["notes", "📝", "Notes"], ["results", "🎓", "Study Results"], ["mood", "🌈", "Mood Diary"],
  ["wishes", "🎁", "Wishlist"], ["tips", "📖", "Love Tips"], ["about", "⚙️", "Settings"],
];

/* ---------- pages ---------- */
function Home({ cy, go, name }) {
  const ph = PHASE[cy.phaseOf(today())];
  return (<>
    <h1>Hi{name ? `, ${name}` : ""} 💗</h1>
    <p className="muted">Little efforts, big love. Know her better, care for her better.</p>
    <div className="card" style={{ background: "var(--ink)", color: "#fff" }}>
      {cy.daysLeft === null ? (<><h2>Start here</h2><p>Add the last period date to unlock predictions.</p><button className="btn" onClick={() => go("calendar")}>Set up cycle</button></>) : (<>
        <div className="muted" style={{ color: "#D9C6E4" }}>Next period expected in</div>
        <div className="big">{cy.daysLeft} <span style={{ fontSize: "1.2rem" }}>days</span></div>
        <p>{cy.next}</p>
      </>)}
    </div>
    <div className="card"><span className="pill" style={{ background: ph.color }}>{ph.label}</span><h3 style={{ marginTop: 10 }}>Today's effort</h3><p>{ph.tip}</p></div>
    <Ad slot="HOME TOP" />
    <div className="grid">{PAGES.slice(1, 8).map(([k, i, l]) => <button key={k} className="card btn alt" onClick={() => go(k)} style={{ textAlign: "left" }}><div style={{ fontSize: "1.6rem" }}>{i}</div>{l}</button>)}</div>
  </>);
}

function Calendar({ cfg, setCfg, cy }) {
  const [m, setM] = useState(new Date());
  const y = m.getFullYear(), mo = m.getMonth();
  const first = new Date(y, mo, 1).getDay(), n = new Date(y, mo + 1, 0).getDate();
  const cells = [...Array(first).fill(null), ...Array.from({ length: n }, (_, i) => i + 1)];
  return (<>
    <h1>Cycle Calendar</h1>
    <div className="card">
      <div className="row">
        <div><label>Last period start<input type="date" value={cfg.last} onChange={(e) => setCfg({ ...cfg, last: e.target.value })} /></label></div>
        <div><label>Cycle length (days)<input type="number" min="20" max="45" value={cfg.len} onChange={(e) => setCfg({ ...cfg, len: +e.target.value || 28 })} /></label></div>
        <div><label>Period length<input type="number" min="2" max="10" value={cfg.plen} onChange={(e) => setCfg({ ...cfg, plen: +e.target.value || 5 })} /></label></div>
      </div>
    </div>
    <div className="card">
      <div className="row" style={{ marginBottom: 12 }}>
        <button className="btn alt" onClick={() => setM(new Date(y, mo - 1, 1))}>‹</button>
        <h3 style={{ textAlign: "center", margin: 0 }}>{m.toLocaleString("default", { month: "long", year: "numeric" })}</h3>
        <button className="btn alt" onClick={() => setM(new Date(y, mo + 1, 1))}>›</button>
      </div>
      <div className="cal">
        {"SMTWTFS".split("").map((d, i) => <div key={i} className="h">{d}</div>)}
        {cells.map((d, i) => {
          if (!d) return <div key={i} />;
          const ds = iso(new Date(y, mo, d)), p = cfg.last ? cy.phaseOf(ds) : "";
          const c = p && p !== "normal" ? PHASE[p].color : null;
          return <div key={i} style={{ background: c || "transparent", color: c ? "#fff" : "inherit", outline: ds === today() ? "2px solid var(--ink)" : "none" }}>{d}</div>;
        })}
      </div>
      <div className="row" style={{ marginTop: 14 }}>
        {["period", "fertile", "ovulation", "pms"].map((k) => <span key={k} className="pill" style={{ background: PHASE[k].color }}>{PHASE[k].label}</span>)}
      </div>
    </div>
    <p className="muted">Predictions are estimates based on an average cycle, not medical advice.</p>
  </>);
}

function Care({ cy }) {
  const ph = cy.phaseOf(today());
  const ideas = ["Bring her favourite snack", "Send a good-morning text", "Plan a surprise call", "Handwrite a short love note", "Order her favourite meal", "Offer a shoulder massage", "Plan a movie night", "Remember a small detail and mention it"];
  const [done, setDone] = useStore("effort", []);
  return (<>
    <h1>Care for Her</h1>
    <div className="card"><span className="pill" style={{ background: PHASE[ph].color }}>{PHASE[ph].label}</span><p>{PHASE[ph].tip}</p>
      {cy.daysLeft !== null && <p className="muted">Period in {cy.daysLeft} days. Keep a care kit ready: pads, chocolate, heating pad.</p>}</div>
    <h3>Effort checklist</h3>
    {ideas.map((x) => <label key={x} className="card" style={{ display: "flex", gap: 10, padding: 14 }}>
      <input type="checkbox" style={{ width: 20, margin: 0 }} checked={done.includes(x)} onChange={() => setDone(done.includes(x) ? done.filter((d) => d !== x) : [...done, x])} />{x}</label>)}
    <p className="muted">{done.length} of {ideas.length} efforts done 💪</p>
  </>);
}

function Notes() {
  const [list, setList] = useStore("notes", []);
  const [t, setT] = useState(""), [b, setB] = useState("");
  const save = () => { if (!t && !b) return; setList([{ id: uid(), t, b, d: today() }, ...list]); setT(""); setB(""); };
  return (<>
    <h1>Notes</h1>
    <div className="card"><input placeholder="Title" value={t} onChange={(e) => setT(e.target.value)} />
      <textarea rows="3" placeholder="Her likes, dislikes, sizes, dates to remember…" value={b} onChange={(e) => setB(e.target.value)} />
      <button className="btn" onClick={save}>Save note</button></div>
    {list.length === 0 && <p className="muted">No notes yet. Write the first thing you want to remember about her.</p>}
    {list.map((n) => <div className="card" key={n.id}><div className="row"><h3 style={{ margin: 0 }}>{n.t}</h3><button className="del" style={{ flex: "0 0 30px" }} aria-label="Delete note" onClick={() => setList(list.filter((x) => x.id !== n.id))}>✕</button></div><p style={{ whiteSpace: "pre-wrap" }}>{n.b}</p><small className="muted">{n.d}</small></div>)}
  </>);
}

function Results() {
  const [list, setList] = useStore("results", []);
  const [f, setF] = useState({ exam: "", subject: "", got: "", max: "100" });
  const add_ = () => { if (!f.subject || !f.got) return; setList([{ id: uid(), ...f, d: today() }, ...list]); setF({ ...f, subject: "", got: "" }); };
  const pct = (r) => Math.round((+r.got / +r.max) * 100);
  const avg = list.length ? Math.round(list.reduce((a, r) => a + pct(r), 0) / list.length) : 0;
  return (<>
    <h1>Study Results</h1>
    <div className="card"><div className="row">
      <input placeholder="Exam (e.g. Midterm)" value={f.exam} onChange={(e) => setF({ ...f, exam: e.target.value })} />
      <input placeholder="Subject" value={f.subject} onChange={(e) => setF({ ...f, subject: e.target.value })} /></div>
      <div className="row"><input type="number" placeholder="Marks got" value={f.got} onChange={(e) => setF({ ...f, got: e.target.value })} />
        <input type="number" placeholder="Out of" value={f.max} onChange={(e) => setF({ ...f, max: e.target.value })} /></div>
      <button className="btn" onClick={add_}>Add result</button></div>
    {list.length > 0 && <div className="card"><div className="muted">Average score</div><div className="big">{avg}%</div></div>}
    {list.map((r) => <div className="card" key={r.id}>
      <div className="row"><div><b>{r.subject}</b><div className="muted">{r.exam} · {r.d}</div></div><b style={{ flex: "0 0 80px" }}>{r.got}/{r.max}</b>
        <button className="del" style={{ flex: "0 0 30px" }} aria-label="Delete result" onClick={() => setList(list.filter((x) => x.id !== r.id))}>✕</button></div>
      <div style={{ height: 8, background: "var(--bg)", borderRadius: 9, marginTop: 8 }}><div style={{ width: pct(r) + "%", height: 8, borderRadius: 9, background: pct(r) >= 60 ? "var(--mint)" : "var(--rose)" }} /></div></div>)}
    <Ad slot="RESULTS" />
  </>);
}

function Mood() {
  const [list, setList] = useStore("moods", []);
  const [txt, setTxt] = useState("");
  const moods = ["😊", "😍", "😴", "😢", "😡", "🤒"];
  const log = (e) => setList([{ id: uid(), e, txt, d: today() }, ...list.filter((x) => x.d !== today())]) || setTxt("");
  return (<>
    <h1>Mood Diary</h1>
    <div className="card"><p>How is she feeling today?</p>
      <input placeholder="Optional note" value={txt} onChange={(e) => setTxt(e.target.value)} />
      <div className="row">{moods.map((e) => <button key={e} className="btn alt" style={{ fontSize: "1.6rem" }} aria-label={"Mood " + e} onClick={() => log(e)}>{e}</button>)}</div></div>
    {list.map((m) => <div key={m.id} className="card row"><span style={{ fontSize: "1.8rem", flex: "0 0 50px" }}>{m.e}</span><div><b>{m.d}</b><div className="muted">{m.txt}</div></div></div>)}
  </>);
}

function Wishes() {
  const [list, setList] = useStore("wishes", []);
  const [t, setT] = useState("");
  const add_ = () => { if (t) { setList([{ id: uid(), t, ok: false }, ...list]); setT(""); } };
  return (<>
    <h1>Wishlist</h1>
    <div className="card row"><input style={{ margin: 0 }} placeholder="Something she mentioned wanting…" value={t} onChange={(e) => setT(e.target.value)} /><button className="btn" style={{ flex: "0 0 auto" }} onClick={add_}>Add wish</button></div>
    {list.length === 0 && <p className="muted">Nothing here yet. Add gifts she hinted at.</p>}
    {list.map((w) => <div key={w.id} className="card row">
      <label style={{ display: "flex", gap: 10, textDecoration: w.ok ? "line-through" : "none" }}><input type="checkbox" style={{ width: 20, margin: 0 }} checked={w.ok} onChange={() => setList(list.map((x) => x.id === w.id ? { ...x, ok: !x.ok } : x))} />{w.t}</label>
      <button className="del" style={{ flex: "0 0 30px" }} aria-label="Delete wish" onClick={() => setList(list.filter((x) => x.id !== w.id))}>✕</button></div>)}
  </>);
}

function Tips() {
  const posts = [
    ["Understanding the 4 phases of her cycle", "Her energy and mood shift through menstrual, follicular, ovulation and luteal phases. Knowing this helps you plan dates and give support at the right time."],
    ["10 small things that make her feel loved", "Remember the small details, send a check-in message, handle a chore, listen without fixing, and celebrate her wins."],
    ["How to support her during exams", "Offer quiet study time, bring snacks, avoid unnecessary arguments and celebrate every result, big or small."],
    ["Period care kit: what to keep ready", "Pads or tampons, a heating pad, her favourite chocolate, warm tea and a cozy blanket."],
  ];
  return (<><h1>Love Tips</h1>{posts.map(([t, b], i) => <div key={i}><div className="card"><h3>{t}</h3><p>{b}</p></div>{i === 1 && <Ad slot="IN-ARTICLE" />}</div>)}</>);
}

function About({ name, setName, onLogout }) {
  return (<>
    <h1>Settings</h1>
    <div className="card"><label>Your name<input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Aarav" /></label>
      <button className="btn" style={{ marginRight: 10 }} onClick={onLogout}>Log out</button>
      <button className="btn alt" onClick={() => { if (confirm("Delete all LoveBite data on this device?")) { Object.keys(localStorage).filter((k) => k.startsWith("lb_")).forEach((k) => localStorage.removeItem(k)); location.reload(); } }}>Erase all data</button></div>
    <div className="card"><h3>About LoveBite</h3><p>LoveBite helps partners show care through small, thoughtful efforts. Your data stays on your own device.</p>
      <p className="muted">Cycle predictions are estimates and not medical advice.</p></div>
  </>);
}

/* ---------- landing + auth (accounts are stored on this device only) ---------- */
const sha = async (s) => {
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return Array.from(new Uint8Array(b)).map((x) => x.toString(16).padStart(2, "0")).join("");
};

function Landing({ onAuth }) {
  const [mode, setMode] = useState("signup");
  const [users, setUsers] = useStore("users", []);
  const [f, setF] = useState({ name: "", email: "", pw: "" });
  const [err, setErr] = useState("");
  const pick = (m) => { setMode(m); setErr(""); document.getElementById("auth")?.scrollIntoView({ behavior: "smooth" }); };
  const submit = async () => {
    const email = f.email.trim().toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(email)) return setErr("Enter a valid email address.");
    if (f.pw.length < 6) return setErr("Password must be at least 6 characters.");
    const h = await sha(f.pw);
    if (mode === "signup") {
      if (!f.name.trim()) return setErr("Enter your name.");
      if (users.some((u) => u.email === email)) return setErr("This email already has an account. Log in instead.");
      setUsers([...users, { name: f.name.trim(), email, h }]);
      onAuth({ name: f.name.trim(), email });
    } else {
      const u = users.find((x) => x.email === email && x.h === h);
      if (!u) return setErr("Email or password is incorrect.");
      onAuth({ name: u.name, email });
    }
  };
  return (
    <div className="land">
      <header className="row top"><div className="logo" style={{ padding: 0 }}>LoveBite 💗</div>
        <div className="row" style={{ justifyContent: "flex-end", flex: "0 0 auto" }}>
          <button className="btn alt" onClick={() => pick("login")}>Log in</button>
          <button className="btn" onClick={() => pick("signup")}>Sign up</button></div></header>
      <section className="hero">
        <h1>Love grows with small efforts.</h1>
        <p className="muted" style={{ fontSize: "1.1rem" }}>LoveBite helps you remember her cycle, her notes, her results and her wishes, so you can show up at the right moment.</p>
        <button className="btn" style={{ fontSize: "1.05rem", padding: "14px 28px" }} onClick={() => pick("signup")}>Sign up free</button>
        <div className="grid" style={{ marginTop: 28 }}>
          {[["📅", "Period calendar", "Know when it is coming."], ["📝", "Notes & wishlist", "Remember what she loves."], ["🎓", "Study results", "Celebrate every score."]].map(([i, t, d]) =>
            <div className="card" key={t}><div style={{ fontSize: "1.6rem" }}>{i}</div><h3>{t}</h3><span className="muted">{d}</span></div>)}
        </div>
      </section>
      <section id="auth" className="card authbox">
        <div className="row" style={{ marginBottom: 12 }}>
          <button className={"btn " + (mode === "signup" ? "" : "alt")} onClick={() => pick("signup")}>Sign up</button>
          <button className={"btn " + (mode === "login" ? "" : "alt")} onClick={() => pick("login")}>Log in</button></div>
        {mode === "signup" && <input placeholder="Your name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />}
        <input type="email" placeholder="Email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
        <input type="password" placeholder="Password (6+ characters)" value={f.pw} onChange={(e) => setF({ ...f, pw: e.target.value })} onKeyDown={(e) => e.key === "Enter" && submit()} />
        {err && <p role="alert" style={{ color: "#C23B6A", margin: "0 0 10px" }}>{err}</p>}
        <button className="btn" style={{ width: "100%" }} onClick={submit}>{mode === "signup" ? "Create my account" : "Log in"}</button>
      </section>
      <p className="muted" style={{ textAlign: "center" }}>Cycle predictions are estimates, not medical advice.</p>
    </div>
  );
}

/* ---------- app ---------- */
export default function App() {
  const [page, setPage] = useState("home");
  const [cfg, setCfg] = useStore("cycle", { last: "", len: 28, plen: 5 });
  const [name, setName] = useStore("name", "");
  const [user, setUser] = useStore("user", null);
  const cy = useCycle(cfg);
  if (!user) return (<><style>{css}</style><Landing onAuth={(u) => { setUser(u); setName(u.name); }} /></>);
  const go = (p) => { setPage(p); window.scrollTo(0, 0); };
  const View = {
    home: <Home cy={cy} go={go} name={name} />, calendar: <Calendar cfg={cfg} setCfg={setCfg} cy={cy} />,
    care: <Care cy={cy} />, notes: <Notes />, results: <Results />, mood: <Mood />, wishes: <Wishes />, tips: <Tips />,
    about: <About name={name} setName={setName} onLogout={() => { setUser(null); setPage("home"); }} />,
  }[page];
  return (<><style>{css}</style>
    <div className="app">
      <aside className="side"><div className="logo">LoveBite 💗</div><nav className="nav">
        {PAGES.map(([k, i, l]) => <button key={k} className={page === k ? "on" : ""} onClick={() => go(k)}><span>{i}</span>{l}</button>)}</nav></aside>
      <main className="main">{View}</main>
    </div>
    <nav className="tabs">{PAGES.map(([k, i, l]) => <button key={k} className={page === k ? "on" : ""} onClick={() => go(k)}>{i} {l}</button>)}</nav>
  </>);
}
