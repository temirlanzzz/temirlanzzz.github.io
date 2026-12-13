import { useEffect, useMemo, useRef, useState } from "react";
import {
  Badge, Button, Card, DataGrid, EmergencyBanner, HexGridBackground, InputField, MagiSystemPanel,
  MonitorOverlay, NavigationTabs, PhaseStatusStack, PilotCard, SegmentDisplay, StatusStamp, Stepper,
  SurveillanceGrid, TargetingContainer, TerminalDisplay, TitleScreen,
} from "@mdrbx/nerv-ui";
import { projects, docs } from "virtual:portfolio";
import { career, papers, education, stack } from "./data.js";
import { index } from "./search.js";

// Paths in the portfolio data are relative to the site root; this page lives at /nerv/.
const at = (p) => (/^https?:/.test(p) ? p : "../" + p);
const reduceMotion = typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

const TABS = [
  { id: "dossier", label: "DOSSIER" },
  { id: "operations", label: "OPERATIONS" },
  { id: "record", label: "SERVICE RECORD" },
  { id: "query", label: "QUERY" },
  { id: "contact", label: "CONTACT" },
];

const SPLASH = [
  { role: "label", text: "EPISODE 06", anchor: "top-left", font: "display", size: "sm" },
  { role: "hero", text: ["TEMIRLAN", "ZARYMKANOV"], anchor: "center", align: "center", size: "lg", width: "wide" },
  { role: "support", text: "AI ENGINEER", anchor: "bottom-center", align: "center", font: "display", size: "sm" },
  { role: "footer", text: "PRESS ANY KEY", anchor: "bottom-right", font: "mono", size: "xs", tone: "muted" },
];

// Props are hoisted: TerminalDisplay restarts its typewriter whenever `lines` changes identity.
const BRIEF = [
  "LOADING PERSONNEL FILE ......... OK",
  "I'm an AI engineer, and I like building things.",
  "Worked across web development, machine learning and team leading:",
  "consulting, robotics, ads management, medical AI, e-commerce.",
  "Every demo in OPERATIONS is live and runs in your browser.",
  "MSc Data Analytics (Hildesheim) · BSc CS (Nazarbayev University).",
];

function Clock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => { const t = setInterval(() => setNow(new Date()), 1000); return () => clearInterval(t); }, []);
  return <span>{now.toISOString().slice(11, 19)} UTC</span>;
}

function Splash({ onDone }) {
  useEffect(() => {
    const t = setTimeout(onDone, reduceMotion ? 1800 : 4200);
    const key = () => onDone();
    addEventListener("keydown", key);
    return () => { clearTimeout(t); removeEventListener("keydown", key); };
  }, [onDone]);
  return (
    <button className="splash" onClick={onDone} aria-label="Skip the title card">
      <TitleScreen
        template="freeform"
        appearance="glow"
        reveal={reduceMotion ? "none" : "minimal"}
        blocks={SPLASH}
      />
    </button>
  );
}

function Dossier() {
  return (
    <div className="grid two">
      <div className="stack">
        <PilotCard
          designation="AI ENGINEER"
          name="TEMIRLAN ZARYMKANOV"
          unit="ADIGY.AI · TEAM LEAD"
          plugNumber="06"
          checkStatus="SYNC"
          color="orange"
          fields={[
            { label: "BASE", value: "ALMATY, KAZAKHSTAN", status: "ok" },
            { label: "SERVICE", value: "6 YEARS · 6 TEAMS", status: "ok" },
            { label: "FIELDS", value: "WEB · ML · ROBOTICS · ADS · MEDICAL AI", status: "ok" },
            { label: "STATUS", value: "OPEN TO INTERESTING PROBLEMS", status: "warning" },
          ]}
        />
        <MagiSystemPanel
          title="DELIBERATION: HIRE?"
          votes={[
            { name: "RESEARCH", status: "accepted" },
            { name: "ENGINEERING", status: "accepted" },
            { name: "LEADERSHIP", status: "accepted" },
          ]}
        />
      </div>
      <div className="stack">
        <TerminalDisplay
          title="PERSONNEL BRIEF"
          color="orange"
          typewriter={!reduceMotion}
          typeSpeed={12}
          lineDelay={150}
          prompt=">"
          lines={BRIEF}
        />
        <Card title="FIELD RESULTS" eyebrow="MEASURED IN PRODUCTION" variant="hud">
          <div className="kpis">
            <SegmentDisplay value={20} format="raw" digits={2} color="green" label="+% USER REVENUE" subLabel="ADIGY.AI" size="md" />
            <SegmentDisplay value={35} format="raw" digits={2} color="cyan" label="−% CLOUD COST" subLabel="ADIGY.AI" size="md" />
            <SegmentDisplay value={90} format="raw" digits={2} color="orange" label="−% LABELING COST" subLabel="SEWTS" size="md" />
            <SegmentDisplay value={2} format="raw" digits={2} color="red" label="PEER-REVIEWED PAPERS" subLabel="RESEARCH" size="md" />
          </div>
        </Card>
      </div>
    </div>
  );
}

// A feed's video plays only while hovered or focused, so ten feeds stay cheap.
function Feed({ p }) {
  const v = useRef(null);
  const play = () => { const el = v.current; if (el && !reduceMotion) { if (!el.src) el.src = at(p.video); el.play().catch(() => {}); } };
  const stop = () => v.current?.pause();
  return (
    <a className="feed" href={p.priv ? undefined : at(p.demo)} onMouseEnter={play} onMouseLeave={stop} onFocus={play} onBlur={stop}
      aria-label={p.priv ? `${p.name}, private` : `${p.name}: open live demo`}>
      <img src={at(p.img)} alt={p.alt || ""} loading="lazy" />
      {p.video && <video ref={v} muted loop playsInline preload="none" />}
    </a>
  );
}

function Operations() {
  const [open, setOpen] = useState(projects[0].id);
  const p = projects.find((x) => x.id === open);
  return (
    <div className="stack">
      <SurveillanceGrid
        title="LIVE OPERATIONS · HOVER A FEED"
        columns={4}
        color="orange"
        showTimestamp
        animated={!reduceMotion}
        feeds={projects.map((x) => ({
          id: x.id,
          label: x.name.toUpperCase(),
          subLabel: x.kind.toUpperCase(),
          status: x.priv ? "warning" : "active",
          children: <Feed p={x} />,
        }))}
      />
      <div className="grid two">
        <DataGrid
          title="OPERATIONS LOG"
          color="cyan"
          columns={[
            { key: "name", header: "OPERATION", width: "30%" },
            { key: "kpi", header: "RESULT", width: "70%" },
          ]}
          data={projects.map((x) => ({ name: x.name, kpi: `${x.kpi[0]} ${x.kpi[1]}` }))}
          showIndex
        />
        <Card title={p.name.toUpperCase()} eyebrow={p.kind.toUpperCase()} subtitle={p.line} variant="hud"
          footer={
            <div className="row">
              {p.priv ? <Badge label="PRIVATE · IN DEVELOPMENT" variant="warning" /> : <>
                <a className="btn-link" href={at(p.demo)}><Button variant="primary" size="sm">LAUNCH DEMO ↗</Button></a>
                <a className="btn-link" href={p.repo} target="_blank" rel="noopener"><Button variant="ghost" size="sm">SOURCE ↗</Button></a>
              </>}
            </div>
          }>
          <p className="lesson"><b>LESSON —</b> {p.lesson}</p>
          <div className="picker" role="group" aria-label="Choose an operation">
            {projects.map((x) => (
              <button key={x.id} className={x.id === open ? "on" : ""} onClick={() => setOpen(x.id)} aria-pressed={x.id === open}>{x.name}</button>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

function Record() {
  const [step, setStep] = useState(0);
  const c = career[step];
  return (
    <div className="grid two">
      <Card title="SERVICE RECORD" eyebrow="2020 — NOW · SELECT AN ENTRY">
        <Stepper
          direction="vertical"
          color="orange"
          activeStep={step}
          steps={career.map((x) => ({ label: x.role.toUpperCase(), description: x.when }))}
        />
        <div className="picker" role="group" aria-label="Choose a role">
          {career.map((x, i) => (
            <button key={x.when} className={i === step ? "on" : ""} onClick={() => setStep(i)} aria-pressed={i === step}>{x.org.split(" · ")[0]}</button>
          ))}
        </div>
      </Card>
      <div className="stack">
        <TargetingContainer label={c.when} color="cyan">
          <div className="entry">
            <h3>{c.role}</h3>
            <p className="muted">{c.org}</p>
            <ul>{c.wins.map((w) => <li key={w}>{w}</li>)}</ul>
          </div>
        </TargetingContainer>
        <PhaseStatusStack title="TRAINING" color="green" phases={education.map((e) => ({ ...e, status: "ok" }))} />
        <Card title="PUBLICATIONS" eyebrow="PEER REVIEWED">
          {papers.map((x) => (
            <a key={x.url} className="paper" href={x.url} target="_blank" rel="noopener">
              <span className="muted">{x.year} · {x.venue}</span>
              <span>{x.title} ↗</span>
            </a>
          ))}
        </Card>
        <Card title="EQUIPMENT">
          <div className="row wrap">{stack.map((s) => <Badge key={s} label={s.toUpperCase()} size="sm" />)}</div>
        </Card>
      </div>
    </div>
  );
}

function Query() {
  const search = useMemo(() => index(docs), []);
  const [q, setQ] = useState("active learning");
  const hits = search(q);
  return (
    <div className="grid two">
      <Card title="QUERY THE RESUME" eyebrow={`OKAPI BM25 · ${docs.length} RECORDS`} variant="hud">
        <InputField label="SEARCH TERM" color="orange" value={q} onChange={(e) => setQ(e.target.value)} placeholder="computer vision, cost, leadership…" hint="Ranked live in your browser. Nothing is sent anywhere." />
        <div className="row wrap" style={{ marginTop: 14 }}>
          {["computer vision", "cost", "team lead", "llm evaluation", "pytorch"].map((s) => (
            <Button key={s} variant="terminal" size="sm" onClick={() => setQ(s)}>{s.toUpperCase()}</Button>
          ))}
        </div>
      </Card>
      <TerminalDisplay
        key={q}
        title={`RESULTS · ${hits.length}`}
        color={hits.length ? "green" : "red"}
        showLineNumbers
        maxHeight="420px"
        lines={hits.length
          ? hits.flatMap((h) => [`[${h.s.toFixed(2)}] ${docs[h.i][0].toUpperCase()}`, `  ${docs[h.i][1]}`])
          : ["NO MATCHING RECORDS.", "Try: python, robotics, infrastructure, research."]}
      />
    </div>
  );
}

function Contact() {
  return (
    <div className="contact">
      <EmergencyBanner severity="warning" text="PILOT AVAILABLE" subtext="OPEN TO INTERESTING PROBLEMS · ALMATY / REMOTE" animateStripes={!reduceMotion} />
      <StatusStamp text="OPEN CHANNEL" subtitle="INTERESTING PROBLEMS ONLY" color="orange" rotation={-4} doubleBordered />
      <div className="row wrap center">
        <a className="btn-link" href="mailto:temirlan.zarymkanov@gmail.com"><Button variant="primary" size="lg">TRANSMIT: EMAIL</Button></a>
        <a className="btn-link" href="https://github.com/temirlanzzz" target="_blank" rel="noopener"><Button variant="ghost" size="lg">GITHUB ↗</Button></a>
        <a className="btn-link" href="https://linkedin.com/in/temirlan-zarymkanov" target="_blank" rel="noopener"><Button variant="ghost" size="lg">LINKEDIN ↗</Button></a>
      </div>
    </div>
  );
}

const PANES = { dossier: Dossier, operations: Operations, record: Record, query: Query, contact: Contact };

export default function App() {
  const initial = TABS.some((t) => "#" + t.id === location.hash) ? location.hash.slice(1) : "dossier";
  const [tab, setTab] = useState(initial);
  const [splash, setSplash] = useState(() => { try { return !sessionStorage.getItem("nerv-seen") && !location.hash; } catch { return true; } });
  const done = () => { setSplash(false); try { sessionStorage.setItem("nerv-seen", "1"); } catch { /* private mode */ } };
  const change = (id) => { setTab(id); history.replaceState(null, "", "#" + id); scrollTo({ top: 0 }); };
  const Pane = PANES[tab];

  return (
    <>
      <HexGridBackground className="bg" color="#FF9900" opacity={0.06} animated={!reduceMotion} />
      <MonitorOverlay className="crt" color="orange" opacity={0.18} density="sparse" animated={!reduceMotion} />
      {splash && <Splash onDone={done} />}
      <div className="shell">
        <header className="top">
          <div className="id">
            <span className="kanji" aria-hidden="true">技術者</span>
            <div>
              <h1>TEMIRLAN ZARYMKANOV</h1>
              <p className="muted">AI ENGINEER · COMMAND INTERFACE</p>
            </div>
          </div>
          <div className="meta">
            <Clock />
            <a href="../" className="back">STANDARD INTERFACE ↩</a>
          </div>
        </header>
        <nav className="tabs"><NavigationTabs tabs={TABS} activeTab={tab} onTabChange={change} color="orange" /></nav>
        <main><Pane /></main>
        <footer className="foot">
          <span>© 2026 TEMIRLAN ZARYMKANOV</span>
          <span>UI: <a href="https://github.com/mdrbx/nerv-ui" target="_blank" rel="noopener">NERV-UI</a> (MIT)</span>
        </footer>
      </div>
    </>
  );
}
