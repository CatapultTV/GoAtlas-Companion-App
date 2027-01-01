import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import App from "./App";

afterEach(() => {
  cleanup();
});

describe("GoAtlas Companion UI", () => {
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

  it("opens the dice collection from the navigation", () => {
    render(<App />);

    fireEvent.click(screen.getByRole("button", { name: "My dice" }));

    expect(screen.getByRole("heading", { name: "My dice" })).toBeTruthy();
    expect(screen.getByText("GoDice · A4")).toBeTruthy();
  });

  it("updates a device status and the Home connected count when disconnected", () => {
    render(<App />);

    fireEvent.click(screen.getByRole("button", { name: "My dice" }));

    const firstDieCard = screen.getByText("GoDice · A4").closest("article");
    expect(firstDieCard).not.toBeNull();

    fireEvent.click(within(firstDieCard as HTMLElement).getByRole("button", { name: "Disconnect" }));

    expect(within(firstDieCard as HTMLElement).getByText("Disconnected")).toBeTruthy();
    expect(screen.getAllByText("Disconnected")).toHaveLength(2);

    fireEvent.click(screen.getByRole("button", { name: "The table" }));

    expect(screen.getByRole("region", { name: "The table" }).childElementCount).toBe(0);
  });

  it("shows the connection preview without claiming hardware is connected", () => {
    render(<App />);

    fireEvent.click(screen.getByRole("button", { name: "Connections" }));

    expect(screen.getByRole("heading", { name: "Connections" })).toBeTruthy();
    expect(screen.getByText("Connection service is not wired yet")).toBeTruthy();
  });
});
