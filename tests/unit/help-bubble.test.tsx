import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { HelpBubble } from "@/components/HelpBubble";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

it("opens, sends a message, shows fallback, and closes with Escape or the close button", async () => {
  Object.defineProperties(HTMLDialogElement.prototype, {
    showModal: {
      configurable: true,
      value(this: HTMLDialogElement) {
        this.setAttribute("open", "");
      },
    },
    close: {
      configurable: true,
      value(this: HTMLDialogElement) {
        this.removeAttribute("open");
        this.dispatchEvent(new Event("close"));
      },
    },
  });
  const fetchHelp = vi.fn().mockResolvedValue({
    ok: true,
    status: 200,
    json: async () => ({
      fallback: true,
      message: "Please contact us on WhatsApp for help.",
    }),
  });
  vi.stubGlobal("fetch", fetchHelp);
  render(<HelpBubble whatsappHref="https://wa.me/919876543210" />);
  const trigger = screen.getByRole("button", { name: "Open help" });
  fireEvent.click(trigger);
  const dialog = screen.getByRole("dialog");
  const input = screen.getByRole("textbox");
  expect(document.activeElement).toBe(input);
  fireEvent.change(input, { target: { value: "How do I check status?" } });
  fireEvent.submit(input.closest("form")!);
  await waitFor(() =>
    expect(
      screen.getByText("Please contact us on WhatsApp for help."),
    ).toBeTruthy(),
  );
  expect(JSON.parse(fetchHelp.mock.calls[0][1].body)).toEqual({
    message: "How do I check status?",
    history: [],
  });
  fireEvent.keyDown(dialog, { key: "Escape" });
  expect(dialog.hasAttribute("open")).toBe(false);
  expect(document.activeElement).toBe(trigger);
  fireEvent.click(trigger);
  fireEvent.click(screen.getByRole("button", { name: "Close help" }));
  expect(dialog.hasAttribute("open")).toBe(false);
});
