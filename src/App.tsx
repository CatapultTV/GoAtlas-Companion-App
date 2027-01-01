import { useState } from "react";
import {
  Activity, BatteryFull, Bluetooth, ChevronDown, CircleHelp, Dice5,
  Gem, Home, Settings, ShieldCheck, Sparkles, Wifi, Zap
} from "lucide-react";

type Section = "home" | "dice" | "connections" | "activity" | "settings";
type Die = { id: string; colour: string; shell: string; battery: number; connected: boolean };

const initialDice: Die[] = [
  { id: "GoDice · A4", colour: "#d85b50", shell: "D20", battery: 92, connected: true },
  { id: "GoDice · B7", colour: "#4f9b87", shell: "D12", battery: 76, connected: true },
  { id: "GoDice · C2", colour: "#d2a64f", shell: "D8", battery: 48, connected: false }
];

const nav: { id: Section; label: string; icon: typeof Home }[] = [
  { id: "home", label: "The table", icon: Home },
  { id: "dice", label: "My dice", icon: Dice5 },
  { id: "connections", label: "Connections", icon: Bluetooth },
  { id: "activity", label: "Roll history", icon: Activity },
  { id: "settings", label: "Settings", icon: Settings }
];

function App() {
  const [section, setSection] = useState<Section>("home");
  const [dice, setDice] = useState(initialDice);
  const [selectedShell, setSelectedShell] = useState("D20");
  const [showSettings, setShowSettings] = useState(false);
  const [rollCount, setRollCount] = useState(0);

  const connected = dice.filter((die) => die.connected).length;
  const activeDie = dice.find((die) => die.connected);

  function toggleConnection(id: string) {
    setDice((current) => current.map((die) => die.id === id ? { ...die, connected: !die.connected } : die));
  }

  return (
    <div className="app-shell">
      <aside className="ribbon" aria-label="Main navigation">
        <div className="brand-mark"><Gem size={23} strokeWidth={1.6} /></div>
        <div className="ribbon-rule" />
        <nav>
          {nav.map(({ id, label, icon: Icon }) => (
            <button key={id} className={section === id ? "nav-item active" : "nav-item"} onClick={() => setSection(id)} title={label}>
              <Icon size={20} strokeWidth={1.7} />
              <span>{label}</span>
            </button>
          ))}
        </nav>
        <div className="ribbon-bottom">
          <button className="nav-item help-item" title="About GoAtlas"><CircleHelp size={19} /><span>About</span></button>
          <div className="version-mark">UI<br />PREVIEW</div>
        </div>
      </aside>

      <main className="main-panel">
        <header className="topbar">
          <div className="topbar-title"><span className="eyebrow">GOATLAS COMPANION</span><span className="topbar-divider">/</span><span>{nav.find((item) => item.id === section)?.label}</span></div>
          <div className="topbar-status"><span className="status-dot" /> UI preview <span className="topbar-separator">·</span> {connected} of {dice.length} dice connected</div>
          <button className="icon-button top-settings" onClick={() => { setSection("settings"); setShowSettings(!showSettings); }} aria-label="Open settings"><Settings size={18} /></button>
        </header>

        {section === "home" && (
          <section className="home-view">
            <div className="welcome-line"><div><span className="eyebrow">YOUR DIGITAL TABLE</span><h1>Ready when<br />you are.</h1><p className="intro-copy">Your dice, your table. Let fate take its course.</p></div><div className="table-seal"><Sparkles size={18} /><span>THE<br />ROLLING<br />HALL</span></div></div>
            <div className="roll-stage">
              <div className="stage-topline"><span>THE DICE TABLE</span><span className="stage-ornament">✦ &nbsp; ✧ &nbsp; ✦</span><span>PHYSICAL ROLL LINK <i className={connected ? "tiny-led online" : "tiny-led"} /></span></div>
              <div className="dice-display">
                <div className="halo halo-one" /><div className="halo halo-two" />
                <div className="hero-die"><div className="die-face"><span>{selectedShell === "D20" ? "20" : selectedShell.replace("D", "")}</span><small>ATLAS</small></div><div className="die-glint" /></div>
                <div className="orbit orbit-left"><span>✧</span></div><div className="orbit orbit-right"><span>✦</span></div>
              </div>
              <div className="stage-bottomline"><span>{activeDie ? activeDie.id : "NO ACTIVE DICE"}</span><span className="stage-caption">AWAITING A PHYSICAL ROLL</span><span>{selectedShell} · SHELL</span></div>
            </div>
            <div className="home-footer">
              <div className="connected-summary"><div className="mini-dice">{dice.slice(0, 3).map((die) => <span key={die.id} style={{ background: die.colour, opacity: die.connected ? 1 : .35 }} />)}</div><div><strong>{connected} dice connected</strong><small>{connected ? "Your table is standing by" : "Connect a die to begin"}</small></div></div>
              <button className="text-link" onClick={() => setSection("dice")}>MANAGE YOUR DICE <span>↗</span></button>
            </div>
            <div className="preview-note"><ShieldCheck size={14} /> VISUAL PREVIEW · Roll animation and hardware input are not connected yet.</div>
          </section>
        )}

        {section === "dice" && (
          <section className="content-view">
            <div className="section-heading"><div><span className="eyebrow">YOUR COLLECTION</span><h1>My dice</h1><p>Every die has its own colour, character and chosen shell.</p></div><span className="count-seal">{dice.length}<small>DICE</small></span></div>
            <div className="dice-list">{dice.map((die) => (
              <article className="die-card" key={die.id}>
                <div className="physical-die" style={{ "--die-colour": die.colour } as React.CSSProperties}><Dice5 size={34} strokeWidth={1.25} /></div>
                <div className="die-info"><strong>{die.id}</strong><span><i className={die.connected ? "tiny-led online" : "tiny-led"} /> {die.connected ? "Connected" : "Disconnected"}</span><div className="battery-line"><BatteryFull size={14} /> {die.battery}% battery</div></div>
                <label className="shell-picker">SHELL<select value={die.shell} onChange={(event) => setDice((current) => current.map((item) => item.id === die.id ? { ...item, shell: event.target.value } : item))}>{["D4", "D6", "D8", "D10", "D12", "D20", "D100"].map((shell) => <option key={shell}>{shell}</option>)}</select><ChevronDown size={13} /></label>
                <button className={die.connected ? "small-action connected-action" : "small-action"} onClick={() => toggleConnection(die.id)}>{die.connected ? "Disconnect" : "Connect"}</button>
              </article>
            ))}</div>
            <div className="info-strip"><Zap size={17} /><span><strong>Physical colour is device identity.</strong> The shell selection controls which faces Atlas displays; it does not change the die's physical colour.</span></div>
          </section>
        )}

        {section === "connections" && (
          <section className="content-view"><div className="section-heading"><div><span className="eyebrow">DEVICE LINK</span><h1>Connections</h1><p>Manage the dice available to your table.</p></div></div><div className="connection-panel"><div className="connection-emblem"><Bluetooth size={30} /></div><h2>Connection service is not wired yet</h2><p>This UI preview uses sample devices. Bluetooth discovery, pairing and reconnection will be added in a separate backend phase.</p><div className="connection-state"><span className="status-dot" /> {connected} sample devices marked connected</div></div></section>
        )}

        {section === "activity" && (
          <section className="content-view"><div className="section-heading"><div><span className="eyebrow">THE CHRONICLE</span><h1>Roll history</h1><p>A record of the fortunes cast at your table.</p></div></div><div className="empty-state"><div className="empty-icon"><Activity size={28} /></div><h2>No rolls recorded</h2><p>When physical dice are connected, completed rolls will appear here.</p><span className="muted-kicker">THE CHRONICLE AWAITS ITS FIRST ENTRY</span></div></section>
        )}

        {section === "settings" && (
          <section className="content-view"><div className="section-heading"><div><span className="eyebrow">MAKE IT YOURS</span><h1>Settings</h1><p>Companion preferences and presentation.</p></div></div><div className="settings-card"><div className="setting-row"><div><strong>Dice shell preview</strong><small>Choose the shell shown on the Home screen.</small></div><select value={selectedShell} onChange={(event) => setSelectedShell(event.target.value)}>{["D4", "D6", "D8", "D10", "D12", "D20", "D100"].map((shell) => <option key={shell}>{shell}</option>)}</select></div><div className="setting-row"><div><strong>Animation style</strong><small>Visual animation preferences will live here.</small></div><span className="setting-value">Atlas · Classic</span></div><div className="setting-row"><div><strong>Companion status</strong><small>Backend services are intentionally disabled.</small></div><span className="setting-value">UI preview</span></div></div></section>
        )}
      </main>
    </div>
  );
}

export default App;
