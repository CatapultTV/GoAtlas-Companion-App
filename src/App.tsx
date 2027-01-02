import { useState, type CSSProperties } from "react";
import {
  Activity, BatteryFull, Bluetooth, ChevronDown, CircleHelp, Dice5,
  Home, Settings
} from "lucide-react";

type Section = "home" | "dice" | "connections" | "activity" | "settings";
type Die = { id: string; colour: string; shell: string; battery: number; connected: boolean };
type FontTheme = "medieval" | "sci-fi" | "casual";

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
  const [fontTheme, setFontTheme] = useState<FontTheme>("medieval");
  const [masterVolume, setMasterVolume] = useState(65);
  const [soundEffects, setSoundEffects] = useState(true);
  const [showEngraving, setShowEngraving] = useState(true);
  const [engravingIntensity, setEngravingIntensity] = useState(10);

  const connected = dice.filter((die) => die.connected).length;

  function toggleConnection(id: string) {
    setDice((current) => current.map((die) => die.id === id ? { ...die, connected: !die.connected } : die));
  }

  return (
    <div className={`app-shell font-theme-${fontTheme}`}>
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
        {section === "home" && (
          <section className="table-stage" aria-label="The table" data-engraving={showEngraving ? "on" : "off"}>
            <svg className="table-engraving" aria-hidden="true" viewBox="-160 -160 320 320" preserveAspectRatio="xMidYMid meet" style={{ opacity: engravingIntensity / 100 }}>
              <defs>
                <radialGradient id="ray-fade" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="150">
                  <stop offset="0%" stopColor="white" />
                  <stop offset="58%" stopColor="white" stopOpacity=".9" />
                  <stop offset="82%" stopColor="white" stopOpacity=".35" />
                  <stop offset="100%" stopColor="white" stopOpacity="0" />
                </radialGradient>
                <mask id="ray-fade-mask">
                  <rect x="-160" y="-160" width="320" height="320" fill="url(#ray-fade)" />
                </mask>
              </defs>
              <g fill="none" stroke="currentColor">
                {[{ r: 14.4, width: 1.1 }, { r: 18.4, width: 0.8 }, { r: 73.6, width: 1.1 }, { r: 89.6, width: 0.8 }, { r: 118, width: 1.1 }].map(({ r, width }) => <circle key={r} r={r} strokeWidth={width} />)}
                <g mask="url(#ray-fade-mask)">
                  {Array.from({ length: 24 }, (_, i) => {
                    const angle = (i * Math.PI) / 12;
                    const reach = i % 2 === 0 ? 148 : 86.4;
                    return <line key={i} x1={Math.cos(angle) * 21.6} y1={Math.sin(angle) * 21.6} x2={Math.cos(angle) * reach} y2={Math.sin(angle) * reach} strokeWidth="0.8" />;
                  })}
                </g>
              </g>
            </svg>
            <p className="table-waiting" role="status">Waiting for a roll</p>
          </section>
        )}

        {section === "dice" && (
          <section className="content-view section-dice dice-management">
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
                    <div className="device-die" style={{ "--die-colour": die.colour, "--die-icon": `url(https://raw.githubusercontent.com/atlas-vtt/atlas-vtt/main/src/app/assets/dice-icons/${die.shell === "D100" ? "d10" : die.shell.toLowerCase()}.webp)` } as CSSProperties} role="img" aria-label={`${die.id} ${die.shell} die icon in its physical colour`} />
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

          </section>
        )}

        {section === "connections" && (
          <section className="content-view section-connections"><div className="section-heading"><div><h1>Connections</h1><p>Manage the dice available to your table.</p></div></div><div className="connection-panel"><div className="connection-emblem"><Bluetooth size={30} /></div><h2>Connection service is not wired yet</h2><p>This UI preview uses sample devices. Bluetooth discovery, pairing and reconnection will be added in a separate backend phase.</p><div className="connection-state"><span className="status-dot" /> {connected} sample devices marked connected</div></div></section>
        )}

        {section === "activity" && (
          <section className="content-view section-activity"><div className="section-heading"><div><h1>Roll history</h1><p>A record of the fortunes cast at your table.</p></div></div><div className="empty-state"><div className="empty-icon"><Activity size={28} /></div><h2>No rolls recorded</h2><p>When physical dice are connected, completed rolls will appear here.</p></div></section>
        )}

        {section === "settings" && (
          <section className="content-view section-settings"><div className="section-heading"><div><h1>Settings</h1><p>Companion preferences and presentation.</p></div></div><div className="settings-layout">
              <section className="settings-group" aria-labelledby="appearance-settings">
                <h2 id="appearance-settings">Appearance</h2>
                <div className="settings-card">
                  <div className="setting-row"><div><strong>Font style</strong><small>Choose the typography used throughout GoAtlas Companion.</small></div><select aria-label="Font style" value={fontTheme} onChange={(event) => setFontTheme(event.target.value as FontTheme)}><option value="medieval">Medieval</option><option value="sci-fi">Sci-fi</option><option value="casual">Casual</option></select></div>
                </div>
              </section>
              <section className="settings-group" aria-labelledby="audio-settings">
                <h2 id="audio-settings">Audio</h2>
                <div className="settings-card">
                  <div className="setting-row setting-range"><div><strong>Master volume</strong><small>Volume level for future dice and interface sounds.</small></div><div className="range-control"><input aria-label="Master volume" type="range" min="0" max="100" value={masterVolume} onChange={(event) => setMasterVolume(Number(event.target.value))} /><output>{masterVolume}%</output></div></div>
                  <div className="setting-row"><div><strong>Sound effects</strong><small>Enable dice and interface sounds when audio is available.</small></div><label className="toggle-control"><input aria-label="Sound effects" type="checkbox" checked={soundEffects} onChange={(event) => setSoundEffects(event.target.checked)} /><span>{soundEffects ? "On" : "Off"}</span></label></div>
                  <p className="settings-note">Audio playback is not connected in this UI preview.</p>
                </div>
              </section>
              <section className="settings-group" aria-labelledby="table-settings">
                <h2 id="table-settings">The table</h2>
                <div className="settings-card">
                  <div className="setting-row"><div><strong>Radial engraving</strong><small>Show the decorative rings and rays behind the waiting message.</small></div><label className="toggle-control"><input aria-label="Radial engraving" type="checkbox" checked={showEngraving} onChange={(event) => setShowEngraving(event.target.checked)} /><span>{showEngraving ? "On" : "Off"}</span></label></div>
                  <div className="setting-row setting-range"><div><strong>Engraving intensity</strong><small>Adjust the visibility of the table artwork.</small></div><div className="range-control"><input aria-label="Engraving intensity" type="range" min="0" max="30" value={engravingIntensity} onChange={(event) => setEngravingIntensity(Number(event.target.value))} /><output>{engravingIntensity}%</output></div></div>
                </div>
              </section>
              <section className="settings-group" aria-labelledby="about-settings">
                <h2 id="about-settings">About</h2>
                <div className="settings-card"><div className="setting-row"><div><strong>Companion status</strong><small>Backend services are intentionally disabled.</small></div><span className="setting-value">UI preview</span></div></div>
              </section>
            </div></section>
        )}
      </main>
    </div>
  );
}

export default App;
