import { readFileSync } from "node:fs";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import App from "./App";

afterEach(() => {
  cleanup();
});

describe("GoAtlas Companion UI", () => {
  it("declares the bundled AtlasVTT typefaces for display, dice and metadata", () => {
    const styles = readFileSync("src/styles.css", "utf8");

    expect(styles).toContain('font-family: "Atlas Fantaisie Artistique"');
    expect(styles).toContain('font-family: "Atlas Oxanium"');
    expect(styles).toContain('font-family: "Atlas Courier Prime"');
    expect(styles).toContain('url("./assets/fonts/fantaisie-artistique.woff2")');
    expect(styles).toContain('url("./assets/fonts/oxanium.woff2")');
    expect(styles).toContain('url("./assets/fonts/courier-prime.woff2")');
    expect(styles).toContain(".table-stage {\n  background: #171411;");
    expect(styles).toContain(".device-panel,\n.connection-panel,\n.empty-state,\n.settings-card {\n  background: #1e1b17;");
  });

  it("offers medieval, sci-fi and casual font styles and removes the old shell preview", () => {
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: "Settings" }));

    const fontStyle = screen.getByRole("combobox", { name: "Font style" });
    expect(fontStyle).toHaveProperty("value", "medieval");
    expect(within(fontStyle).getAllByRole("option").map((option) => option.textContent)).toEqual(["Medieval", "Sci-fi", "Casual"]);
    fireEvent.change(fontStyle, { target: { value: "sci-fi" } });
    expect(fontStyle).toHaveProperty("value", "sci-fi");
    const styles = readFileSync("src/styles.css", "utf8");
    expect(styles).toContain(".font-theme-sci-fi,\n.font-theme-sci-fi *,");
    expect(styles).toContain(".font-theme-medieval *,");
    expect(styles).toContain(".font-theme-casual *,");
    expect(screen.queryByText("Dice shell preview")).toBeNull();
  });

  it("shows the full-screen waiting table and simplified navigation", () => {
    const { container } = render(<App />);

    const table = screen.getByRole("region", { name: "The table" });
    expect(table.classList.contains("table-stage")).toBe(true);
    expect(screen.getByRole("status").textContent).toBe("Waiting for a roll");
    expect(table.querySelectorAll("canvas")).toHaveLength(0);
    expect(container.querySelector(".topbar")).toBeNull();
    expect(container.querySelector(".eyebrow")).toBeNull();
    expect(screen.queryByText("THE ROLLING HALL")).toBeNull();
    expect(container.querySelector(".muted-kicker")).toBeNull();
    expect(container.querySelector(".table-waiting")).not.toBeNull();
    expect(container.querySelector(".table-engraving circle")).not.toBeNull();
    expect(container.querySelector(".table-engraving line")).not.toBeNull();
    expect(screen.getByRole("img", { name: "AtlasVTT" })).toBeTruthy();

    const tableButton = screen.getByRole("button", { name: "The table" });
    expect(tableButton.querySelector("svg")).not.toBeNull();
  });

  it("places the My Dice sword artwork at the lower-right of the window", () => {
    const styles = readFileSync("src/styles.css", "utf8");
    expect(styles).toContain("position: fixed; z-index: 0; pointer-events: none;");
    expect(styles).toContain("right: 0; bottom: 0; width: min(48vw, 620px); height: 76vh;");
    expect(styles).toContain(".section-dice > * { position: relative; z-index: 1; }");
  });

  it("keeps sword artwork on My Dice only and uses original Atlas die icons", () => {
    const styles = readFileSync("src/styles.css", "utf8");
    const appSource = readFileSync("src/App.tsx", "utf8");
    expect(styles).toContain(".section-dice::before");
    expect(styles).toContain("src/app/assets/brand/sword.webp");
    expect(styles).not.toContain("src/app/assets/looks/mediaeval.webp");
    expect(styles).not.toContain("src/app/assets/looks/own.webp");
    expect(styles).not.toContain("src/app/assets/looks/scifi.webp");
    expect(appSource).toContain("src/app/assets/dice-icons/");
    expect(styles).toContain("mask: var(--die-icon)");
  });

  it("fades the radial rays towards their tips", () => {
    const appSource = readFileSync("src/App.tsx", "utf8");
    expect(appSource).toContain('id="ray-fade"');
    expect(appSource).toContain('stopOpacity=".35"');
    expect(appSource).toContain('mask="url(#ray-fade-mask)"');
  });

  it("centres ribbon icons and scales the radial engraving as a square", () => {
    const styles = readFileSync("src/styles.css", "utf8");
    expect(styles).toMatch(/justify-content: center;\s+gap: 0;\s+padding: 0;/);
    expect(styles).toContain("width: min(82vmin, 900px);");
    expect(styles).toContain("height: min(82vmin, 900px);");
    expect(styles).toContain("transform: translate(-50%, -50%);");
  });

  it("removes the native Electron menu so Alt cannot reveal it", () => {
    const main = readFileSync("electron/main.cjs", "utf8");
    expect(main).toContain("Menu.setApplicationMenu(null)");
  });

  it("organises settings into sections and updates audio and table preferences", () => {
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: "Settings" }));

    expect(screen.getByRole("heading", { name: "Appearance" })).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Audio" })).toBeTruthy();
    expect(screen.getByRole("heading", { name: "The table" })).toBeTruthy();
    expect(screen.getByRole("heading", { name: "About" })).toBeTruthy();

    const volume = screen.getByRole("slider", { name: "Master volume" });
    fireEvent.change(volume, { target: { value: "80" } });
    expect(screen.getByText("80%")).toBeTruthy();

    const soundEffects = screen.getByRole("checkbox", { name: "Sound effects" });
    fireEvent.click(soundEffects);
    expect((soundEffects as HTMLInputElement).checked).toBe(false);
    expect(screen.getByText("Off")).toBeTruthy();

    const engraving = screen.getByRole("checkbox", { name: "Radial engraving" });
    fireEvent.click(engraving);
    expect((engraving as HTMLInputElement).checked).toBe(false);

    fireEvent.click(screen.getByRole("button", { name: "The table" }));
    expect(screen.getByRole("region", { name: "The table" }).getAttribute("data-engraving")).toBe("off");
  });

  it("shows GoDice-style device tiles, battery levels and shell controls", () => {
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: "My dice" }));

    expect(screen.getByText("Dice management")).toBeTruthy();
    expect(screen.getAllByRole("article")).toHaveLength(3);
    expect(screen.getByText("92%")).toBeTruthy();
    expect(screen.getByText("76%")).toBeTruthy();
    expect(screen.getByText("48%")).toBeTruthy();
    expect(screen.getByRole("combobox", { name: "GoDice · A4 shell" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Scan for more dice" })).toHaveProperty("disabled", true);
    expect(screen.getByText("Device discovery is not available in this UI preview.")).toBeTruthy();
    expect(screen.queryByText("Physical colour identifies each GoDice.")).toBeNull();
    expect(document.querySelector(".info-strip")).toBeNull();
  });

  it("updates a device status when disconnected", () => {
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: "My dice" }));

    const firstDieTile = screen.getByText("GoDice · A4").closest("article");
    expect(firstDieTile).not.toBeNull();
    fireEvent.click(within(firstDieTile as HTMLElement).getByRole("button", { name: "Disconnect" }));

    expect(within(firstDieTile as HTMLElement).getByText("Disconnected")).toBeTruthy();
    expect(screen.getAllByText("Disconnected")).toHaveLength(2);
  });

  it("changes the selected shell for an individual die", () => {
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: "My dice" }));

    fireEvent.change(screen.getByRole("combobox", { name: "GoDice · A4 shell" }), { target: { value: "D6" } });

    expect(screen.getByRole("combobox", { name: "GoDice · A4 shell" })).toHaveProperty("value", "D6");
  });

  it("shows the connection preview without claiming hardware is connected", () => {
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: "Connections" }));

    expect(screen.getByRole("heading", { name: "Connections" })).toBeTruthy();
    expect(screen.getByText("Connection service is not wired yet")).toBeTruthy();
  });
});
