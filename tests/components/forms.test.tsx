// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { LoginForm } from "@/components/layout/login-form";
import { TicketActions } from "@/components/tickets/ticket-actions";
import { TicketList } from "@/components/tickets/ticket-list";
import { seedTickets } from "@/lib/server/seed";

const router = { replace: vi.fn(), refresh: vi.fn() };
vi.mock("next/navigation", () => ({ useRouter: () => router, useSearchParams: () => new URLSearchParams() }));

describe("LoginForm", () => {
  it("validates before calling the API", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    render(<LoginForm next="/dashboard" />);
    await userEvent.click(screen.getByRole("button", { name: "Sign in" }));
    expect(screen.getByLabelText("Email")).toHaveAccessibleDescription("Enter a valid email address");
    expect(screen.getByLabelText("Password")).toHaveAttribute("aria-invalid", "true");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("shows a rejected login", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ error: { message: "Email or password is incorrect" } }, { status: 401 })));
    render(<LoginForm next="/dashboard" />);
    await userEvent.type(screen.getByLabelText("Email"), "a@b.dev");
    await userEvent.type(screen.getByLabelText("Password"), "wrong");
    await userEvent.click(screen.getByRole("button", { name: "Sign in" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("incorrect");
  });
});

describe("TicketActions", () => {
  const ticket = seedTickets(1)[0]!;

  it("hides delete from agents", () => {
    render(<TicketActions ticket={ticket} canDelete={false} />);
    expect(screen.queryByRole("button", { name: "Delete ticket" })).not.toBeInTheDocument();
  });

  it("asks admins to confirm", async () => {
    render(<TicketActions ticket={ticket} canDelete />);
    await userEvent.click(screen.getByRole("button", { name: "Delete ticket" }));
    expect(screen.getByRole("button", { name: "Confirm delete" })).toBeInTheDocument();
  });
});

describe("TicketList", () => {
  it("shows the empty state", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ items: [], page: 1, pageSize: 10, total: 0, totalPages: 1 })));
    render(<TicketList />);
    expect(await screen.findByText("No tickets match")).toBeInTheDocument();
  });

  it("shows an error and recovers on retry", async () => {
    const page = { items: seedTickets(1), page: 1, pageSize: 10, total: 1, totalPages: 1 };
    vi.stubGlobal("fetch", vi.fn().mockRejectedValueOnce(new TypeError("offline")).mockResolvedValueOnce(Response.json(page)));
    render(<TicketList />);
    expect(await screen.findByRole("alert")).toHaveTextContent("Could not reach the server");
    await userEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(await screen.findByRole("table")).toBeInTheDocument();
  });
});
