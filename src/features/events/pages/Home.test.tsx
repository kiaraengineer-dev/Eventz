import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";

import Home from "./Home";
import eventService from "../services/event.service";
import { EventProvider } from "../../../shared/components/context/EventContext";

vi.mock("../services/event.service", () => ({
  default: { getAllEvents: vi.fn() },
}));

vi.mock("../../../shared/components/layout/Header", () => ({
  default: () => <header>Header</header>,
}));

vi.mock("../components/CarrosselCard", () => ({
  default: () => <div>Carrossel</div>,
}));

const event = {
  id: 1,
  title: "Festival de Música",
  description: "Um grande festival de música",
  location: "Salvador - BA",
  eventDate: "2026-10-10",
  eventTime: "19:00",
  category: "Música",
  imageUrl: "https://imagem.com/evento.jpg",
  price: 50,
  totalTickets: 100,
  availableTickets: 80,
  provider: "EVENTZ" as const,
  purchaseUrl: null,
};

function renderHome() {
  render(
    <MemoryRouter>
      <EventProvider>
        <Home />
      </EventProvider>
    </MemoryRouter>,
  );
}

describe("Home", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("deve exibir a página e avisar quando o servidor demora", async () => {
    let resolveEvents: (events: (typeof event)[]) => void = () => {};

    vi.mocked(eventService.getAllEvents).mockReturnValue(
      new Promise((resolve) => {
        resolveEvents = resolve;
      }),
    );

    renderHome();

    expect(
      screen.getByRole("heading", { name: /Descubra eventos/ }),
    ).toBeInTheDocument();
    expect(screen.getByText("Carregando eventos...")).toBeInTheDocument();
    expect(
      screen.queryByText(/O servidor está iniciando/),
    ).not.toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(5000);
    });

    expect(screen.getByText(/O servidor está iniciando/)).toBeInTheDocument();

    await act(async () => resolveEvents([event]));

    expect(screen.getByText("Festival de Música")).toBeInTheDocument();
    expect(screen.queryByText("Carregando eventos...")).not.toBeInTheDocument();
  });

  it("deve permitir tentar de novo quando o carregamento falha", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.mocked(eventService.getAllEvents)
      .mockRejectedValueOnce(new Error("timeout"))
      .mockResolvedValueOnce([event]);

    renderHome();
    await act(async () => {});

    expect(
      screen.getByText("Não foi possível carregar os eventos."),
    ).toBeInTheDocument();
    expect(
      screen.queryByText("Nenhum evento encontrado."),
    ).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Tentar de novo" }));
    expect(screen.getByText("Carregando eventos...")).toBeInTheDocument();

    await act(async () => {});

    expect(screen.getByText("Festival de Música")).toBeInTheDocument();
    expect(eventService.getAllEvents).toHaveBeenCalledTimes(2);
  });
});
