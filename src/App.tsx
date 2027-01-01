import { useState, type CSSProperties } from "react";
import {
  Activity, BatteryFull, Bluetooth, ChevronDown, CircleHelp, Dice5,
  Home, Settings, Zap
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

  const connected = dice.filter((die) => die.connected).length;

  function toggleConnection(id: string) {
    setDice((current) => current.map((die) => die.id === id ? { ...die, connected: !die.connected } : die));
  }

  return (
    <div className="app-shell">
      <aside className="ribbon" aria-label="Main navigation">
        <div className="brand-mark">
          <img src="https://raw.githubusercontent.com/atlas-vtt/atlas-vtt/main/src/app/assets/brand/atlas-icon.webp" alt="AtlasVTT" />
        </div>
        <div className="ribbon-rule" />
        <nav>
          {nav.map(({ id, label, icon: Icon }) => (
            <button key={id} className={section === id ? "nav-item active" : "nav-item"} onClick={() => setSection(id)} title={label} aria-label={label}>
              <Icon size={20} strokeWidth={1.7} />
              <span>{label}</span>
            </button>
          ))}
        </nav>
        <div className="ribbon-bottom">
          <button className="nav-item help-item" title="About GoAtlas" aria-label="About GoAtlas"><CircleHelp size={19} /><span>About</span></button>
          <div className="version-mark">UI<br />PREVIEW</div>
        </div>
      </aside>

      <main className="main-panel">
        {section === "home" && <section className="home-view" aria-label="The table" />}

        {section === "dice" && (
          <section className="content-view dice-management">
            <div className="dice-management-heading">
              <div>
                <h1>My dice</h1>
                <p>Dice management</p>
              </div>
              <span className="device-count">{connected} / {dice.length} connected</span>
            </div>

            <div className="device-panel">
              <div className="device-grid">
                {dice.map((die) => (
                  <article className="device-tile" key={die.id}>
                    <div className="device-die" style={{ "--die-colour": die.colour } as CSSProperties} aria-label={`${die.id} physical colour`}>
                      <span>{die.shell.replace("D", "")}</span>
                    </div>
                    <strong>{die.id}</strong>
                    <span className={die.connected ? "device-status online" : "device-status"}>{die.connected ? "Connected" : "Disconnected"}</span>
                    <span className="device-battery"><BatteryFull size={14} /> {die.battery}%</span>
                    <label className="device-shell">
                      <span>Shell</span>
                      <span className="select-wrap">
                        <select aria-label={`${die.id} shell`} value={die.shell} onChange={(event) => setDice((current) => current.map((item) => item.id === die.id ? { ...item, shell: event.target.value } : item))}>
                          {["D4", "D6", "D8", "D10", "D12", "D20", "D100"].map((shell) => <option key={shell}>{shell}</option>)}
                        </select>
                        <ChevronDown size={13} />
                      </span>
                    </label>
                    <button className="device-action" onClick={() => toggleConnection(die.id)}>{die.connected ? "Disconnect" : "Connect"}</button>
                  </article>
                ))}
              </div>
              <button className="scan-button" disabled title="Device scanning will be available when the connection service is implemented">Scan for more dice</button>
              <p className="preview-note">Device discovery is not available in this UI preview.</p>
            </div>

            <div className="info-strip"><Zap size={17} /><span><strong>Physical colour identifies each GoDice.</strong> The selected shell changes its virtual dice type, not its physical colour.</span></div>
          </section>
        )}

        {section === "connections" && (
          <section className="content-view"><div className="section-heading"><div><h1>Connections</h1><p>Manage the dice available to your table.</p></div></div><div className="connection-panel"><div className="connection-emblem"><Bluetooth size={30} /></div><h2>Connection service is not wired yet</h2><p>This UI preview uses sample devices. Bluetooth discovery, pairing and reconnection will be added in a separate backend phase.</p><div className="connection-state"><span className="status-dot" /> {connected} sample devices marked connected</div></div></section>
        )}

        {section === "activity" && (
          <section className="content-view"><div className="section-heading"><div><h1>Roll history</h1><p>A record of the fortunes cast at your table.</p></div></div><div className="empty-state"><div className="empty-icon"><Activity size={28} /></div><h2>No rolls recorded</h2><p>When physical dice are connected, completed rolls will appear here.</p><span className="muted-kicker">THE CHRONICLE AWAITS ITS FIRST ENTRY</span></div></section>
        )}

        {section === "settings" && (
          <section className="content-view"><div className="section-heading"><div><h1>Settings</h1><p>Companion preferences and presentation.</p></div></div><div className="settings-card"><div className="setting-row"><div><strong>Dice shell preview</strong><small>Choose the shell shown on the Home screen.</small></div><select value={selectedShell} onChange={(event) => setSelectedShell(event.target.value)}>{["D4", "D6", "D8", "D10", "D12", "D20", "D100"].map((shell) => <option key={shell}>{shell}</option>)}</select></div><div className="setting-row"><div><strong>Animation style</strong><small>Visual animation preferences will live here.</small></div><span className="setting-value">Atlas · Classic</span></div><div className="setting-row"><div><strong>Companion status</strong><small>Backend services are intentionally disabled.</small></div><span className="setting-value">UI preview</span></div></div></section>
        )}
      </main>
    </div>
  );
}

export default App;
