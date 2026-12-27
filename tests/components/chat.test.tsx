// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Chat, recentHistory } from "@/components/assistant/chat";

/** A response delivered in awkward chunks, to prove partial lines are buffered. */
function ndjson(...chunks: string[]) {
  const encoder = new TextEncoder();
  return new Response(
    new ReadableStream({
      start(controller) {
        chunks.forEach((c) => controller.enqueue(encoder.encode(c)));
        controller.close();
      },
    }),
  );
}

describe("Chat", () => {
  it("renders a streamed reply", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(ndjson('{"type":"delta","text":"Start with "}\n{"type":"del', 'ta","text":"TCK-1001."}\n{"type":"done"}\n')));
    render(<Chat />);
    await userEvent.type(screen.getByLabelText("Message"), "What first?{Enter}");
    expect(await screen.findByText("Start with TCK-1001.")).toBeInTheDocument();
    expect(screen.getByText("What first?")).toBeInTheDocument();
  });

  it("shows the server error and retries", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(Response.json({ error: { message: "AI is not configured" } }, { status: 503 }))
      .mockResolvedValueOnce(ndjson('{"type":"delta","text":"Recovered"}\n{"type":"done"}\n'));
    vi.stubGlobal("fetch", fetchMock);
    render(<Chat />);
    await userEvent.type(screen.getByLabelText("Message"), "Hi{Enter}");
    expect(await screen.findByRole("alert")).toHaveTextContent("AI is not configured");
    await userEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(await screen.findByText("Recovered")).toBeInTheDocument();
  });

  it("reports a stream that ends early", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(ndjson('{"type":"delta","text":"Half"}\n')));
    render(<Chat />);
    await userEvent.type(screen.getByLabelText("Message"), "Hi{Enter}");
    expect(await screen.findByRole("alert")).toHaveTextContent("connection dropped");
  });

  it("keeps history within API limits, starting with the user", () => {
    const history = Array.from({ length: 41 }, (_, i) => ({ role: i % 2 ? "assistant" as const : "user" as const, content: "x" }));
    const recent = recentHistory(history);
    expect(recent.length).toBeLessThanOrEqual(20);
    expect(recent[0]!.role).toBe("user");
  });
});

// Regression: found by the Playwright run. Chromium's scrollIntoView can return a Promise.
it("survives a scrollIntoView that returns a value", async () => {
  Element.prototype.scrollIntoView = vi.fn(() => Promise.resolve()) as unknown as Element["scrollIntoView"];
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(ndjson('{"type":"delta","text":"Fine"}\n{"type":"done"}\n')));
  render(<Chat />);
  await userEvent.type(screen.getByLabelText("Message"), "Hi{Enter}");
  expect(await screen.findByText("Fine")).toBeInTheDocument();
  delete (Element.prototype as Partial<Element>).scrollIntoView;
});

// Regression: found in a real Groq reply, which used markdown despite the prompt.
it("shows assistant markdown bold as plain text", async () => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(ndjson('{"type":"delta","text":"Start with **TCK-1041** today."}\n{"type":"done"}\n')));
  render(<Chat />);
  await userEvent.type(screen.getByLabelText("Message"), "Hi{Enter}");
  expect(await screen.findByText("Start with TCK-1041 today.")).toBeInTheDocument();
});
