
import {
    describe,
    test,
    expect,
    vi,
    beforeEach,
    afterEach
} from "vitest";

import {
    render,
    screen,
    fireEvent,
    waitFor,
    cleanup
} from "@testing-library/react";

import EventsPage from "../pages/EventsPage";
import api from "../services/api";

vi.mock("../services/api", () => ({
    default: {
        get: vi.fn(),
        post: vi.fn()
    },
    authHeaders: token => ({
        headers: {
            Authorization: `Bearer ${token}`
        }
    })
}));

const event = {
    id: 1,
    eventCode: "EVT-001",
    name: "Music Festival",
    venue: "City Arena",
    category: "Concert",
    dateTime: new Date(Date.now() + 86400000).toISOString(),
    ticketPrice: 500,
    availableSeats: 10
};

function renderPage() {
    return render(
        <EventsPage
            token="test-token"
            user={{ name: "Test User" }}
        />
    );
}

beforeEach(() => {
    vi.resetAllMocks();

    api.get.mockResolvedValue({
        data: { events: [event] }
    });
});

afterEach(cleanup);

describe("Events Dashboard", () => {

    test("should search events by name", async () => {
        renderPage();

        await screen.findByText("Music Festival");

        fireEvent.change(
            screen.getByLabelText("Event name"),
            { target: { value: "Music" } }
        );

        fireEvent.click(
            screen.getByRole("button", {
                name: "Search events"
            })
        );

        await waitFor(() => {
            expect(api.get).toHaveBeenCalledWith(
                "/events/search",
                {
                    headers: {
                        Authorization: "Bearer test-token"
                    },
                    params: { name: "Music" }
                }
            );
        });
    });

    test("should book tickets and update available seats", async () => {
        api.post.mockResolvedValue({
            data: {
                booking: {
                    id: 1,
                    tickets: 2,
                    totalPrice: 1000,
                    status: "CONFIRMED",
                    event: {
                        ...event,
                        availableSeats: 8
                    }
                }
            }
        });

        renderPage();

        fireEvent.click(
            await screen.findByRole("button", {
                name: "Book Now"
            })
        );

        fireEvent.change(
            screen.getByLabelText("Number of tickets"),
            { target: { value: "2" } }
        );

        fireEvent.click(
            screen.getByRole("button", {
                name: "Confirm booking"
            })
        );

        await screen.findByText("Booking confirmed successfully");

        expect(api.post).toHaveBeenCalledWith(
            "/events/1/book",
            { tickets: 2 },
            {
                headers: {
                    Authorization: "Bearer test-token"
                }
            }
        );

        expect(
            screen.getByText("8 seats available")
        ).toBeTruthy();
    });

    test("should display booking errors", async () => {
        api.post.mockRejectedValue({
            response: {
                data: {
                    message: "Insufficient available seats"
                }
            }
        });

        renderPage();

        fireEvent.click(
            await screen.findByRole("button", {
                name: "Book Now"
            })
        );

        fireEvent.click(
            screen.getByRole("button", {
                name: "Confirm booking"
            })
        );

        const error = await screen.findByRole("alert");

        expect(error.textContent).toContain(
            "Insufficient available seats"
        );
    });

    test("should disable sold-out and started events", async () => {
        api.get.mockResolvedValue({
            data: {
                events: [
                    {
                        ...event,
                        availableSeats: 0
                    },
                    {
                        ...event,
                        id: 2,
                        name: "Past Concert",
                        dateTime: new Date(
                            Date.now() - 86400000
                        ).toISOString()
                    }
                ]
            }
        });

        renderPage();

        expect(
            (await screen.findByRole("button", {
                name: "Sold out"
            })).disabled
        ).toBe(true);

        expect(
            screen.getByRole("button", {
                name: "Event started"
            }).disabled
        ).toBe(true);
    });

});
