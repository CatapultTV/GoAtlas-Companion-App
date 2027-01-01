import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import App from "./App";

afterEach(() => {
  cleanup();
});

describe("GoAtlas Companion UI", () => {
  it("opens the dice collection from the navigation", () => {
    render(<App />);

    fireEvent.click(screen.getByRole("button", { name: "My dice" }));

    expect(screen.getByRole("heading", { name: "My dice" })).toBeTruthy();
    expect(screen.getByText("GoDice · A4")).toBeTruthy();
  });

  it("updates the connected dice count when a sample device is disconnected", () => {
    render(<App />);

    fireEvent.click(screen.getByRole("button", { name: "My dice" }));
    fireEvent.click(screen.getAllByRole("button", { name: "Disconnect" })[0]);
    fireEvent.click(screen.getByRole("button", { name: "The table" }));

    expect(screen.getByText("1 of 3 dice connected")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "My dice" }));
    expect(screen.getByText("Disconnected")).toBeTruthy();
  });

  it("shows the connection preview without claiming hardware is connected", () => {
    render(<App />);

    fireEvent.click(screen.getByRole("button", { name: "Connections" }));

    expect(screen.getByRole("heading", { name: "Connections" })).toBeTruthy();
    expect(screen.getByText("Connection service is not wired yet")).toBeTruthy();
  });
});
