import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, act } from "@testing-library/react";
import fs from "node:fs";
import App, { MODE_LINES } from "./App";

// The Real-or-mock modal (shared/mode-modal) replaced the simulation banner. This app is Mock only, so the mode is fixed at MOCK.
const STATE = { mode: "mock", liveAvailable: false, liveReason: "This app has no live mode.", workspace: "w-test", customer: { branding: { productName: "Privilege Map", tagline: "t", footer: "" } }, run: {}, settings: {}, problems: [], version: "0.1.0" };
function stubFetch(state = STATE) {
  globalThis.fetch = vi.fn(async (url) => {
    const json = (body, status = 200) => ({ ok: status < 400, status, json: async () => body });
    if (url === "/api/state") return json(state);
    if (url === "/api/talk-track") return json({ steps: [] });
    if (url === "/api/stories") return json({ stories: [] });
    if (url === "/api/info") return json({ realAvailable: false, realReason: "Real is not configured." });
    return json({}, 404);
  });
}
const mount = async () => { const r = render(<App />); await screen.findByTestId("mode-modal"); return r; };
beforeEach(() => { window.location.hash = "#/stories"; stubFetch(); });
afterEach(async () => { await act(async () => { await new Promise((r) => setTimeout(r, 50)); }); cleanup(); vi.restoreAllMocks(); });

describe("Real-or-mock modal", () => {
  it("opens on MOCK with the lab's line (what is simulated, the one gateway exception, UNVERIFIED), and Got it closes it for the session", async () => {
    const { unmount } = await mount();
    const modal = screen.getByTestId("mode-modal");
    expect(modal).toHaveAttribute("data-mode", "mock");
    expect(modal).toHaveTextContent("MOCK");
    expect(modal.textContent).toContain(MODE_LINES.mock);
    expect(modal.textContent).toMatch(/Nothing leaves this machine, except "Run the gateway check", which calls a Privilege gateway only when you have configured one/);
    expect(modal.textContent).toMatch(/UNVERIFIED/);
    fireEvent.click(screen.getByTestId("mode-modal-ok"));
    expect(screen.queryByTestId("mode-modal")).toBeNull();
    unmount();
    render(<App />);
    await screen.findByText("Stories");
    expect(screen.queryByTestId("mode-modal")).toBeNull();
  });

  it("stays MOCK even if the server ever reported another mode (this app has no Real or Live)", async () => {
    stubFetch({ ...STATE, mode: "live" });
    await mount();
    expect(screen.getByTestId("mode-modal")).toHaveAttribute("data-mode", "mock");
  });

  it("the simulation banner is gone from the page and from presenter mode", async () => {
    globalThis.fetch = vi.fn(async (url) => ({ ok: true, status: 200, json: async () => (url === "/api/state" ? STATE : url === "/api/talk-track" ? { steps: [{ title: "Step one", body: "Say this." }] } : url === "/api/stories" ? { stories: [] } : {}) }));
    await mount();
    fireEvent.click(screen.getByTestId("mode-modal-ok"));
    expect(document.querySelector(".banner")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /^Present/ }));
    expect(await screen.findByRole("heading", { name: "Step one" })).toBeInTheDocument();
    expect(document.querySelector(".banner")).toBeNull();
    expect(fs.existsSync(new URL("./components/Banner.jsx", import.meta.url))).toBe(false);
  });
});
