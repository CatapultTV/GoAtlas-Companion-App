import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import App from "./App";
import "./styles.css";

afterEach(() => {
  cleanup();
});

describe("GoAtlas Companion UI", () => {
  it("uses the bundled AtlasVTT typefaces for display, dice and metadata", () => {
    render(<App />);
    const heading = document.createElement("h1");
    const dieNumber = document.createElement("span");
    dieNumber.className = "device-die";
    document.body.append(heading, dieNumber);

    expect(getComputedStyle(heading).fontFamily).toContain("Atlas Fantaisie Artistique");
    expect(getComputedStyle(dieNumber).fontFamily).toContain("Atlas Oxanium");
    heading.remove();
    dieNumber.remove();
  });

  it("shows the plain table screen and simplified navigation", () => {
    const { container } = render(<App />);

    const table = screen.getByRole("region", { name: "The table" });
    expect(table.childElementCount).toBe(0);
    expect(container.querySelector(".topbar")).toBeNull();
    expect(container.querySelector(".eyebrow")).toBeNull();
    expect(screen.queryByText("THE ROLLING HALL")).toBeNull();
    expect(screen.getByRole("img", { name: "AtlasVTT" })).toBeTruthy();

    const tableButton = screen.getByRole("button", { name: "The table" });
    expect(tableButton.querySelector("svg")).not.toBeNull();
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
