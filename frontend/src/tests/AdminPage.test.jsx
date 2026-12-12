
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
    cleanup,
    within
} from "@testing-library/react";

import { MemoryRouter } from "react-router";

import AdminPage from "../pages/AdminPage";
import App from "../App";
import api from "../services/api";

vi.mock("../services/api", () => ({
    default: {
        get: vi.fn(),
        post: vi.fn(),
        put: vi.fn(),
        delete: vi.fn()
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
    dateTime: "2099-12-20T12:00:00.000Z",
    ticketPrice: 500,
    availableSeats: 10
};

const config = {
    headers: {
        Authorization: "Bearer test-token"
    }
};

function renderAdmin() {
    return render(
        <AdminPage token="test-token" />
    );
}

function renderRoute(role) {
    if (role) {
        sessionStorage.setItem(
            "eventifySession",
            JSON.stringify({
                token: "test-token",
                user: {
                    id: 1,
                    name: "Test User",
                    role
                }
            })
        );
    }

    return render(
        <MemoryRouter initialEntries={["/admin"]}>
            <App />
        </MemoryRouter>
    );
}

async function openCreateForm() {
    fireEvent.click(
        await screen.findByRole("button", {
            name: "Add event"
        })
    );

    return screen.getByRole("dialog");
}

function fillEventForm(dialog) {
    const fields = {
        "Event code": "EVT-002",
        "Event name": "Tech Conference",
        "Venue": "Convention Centre",
        "Category": "Conference",
        "Event date and time": "2099-12-25T10:00",
        "Ticket price": "750",
        "Available seats": "50"
    };

    for (const [label, value] of Object.entries(fields)) {
        fireEvent.change(
            within(dialog).getByLabelText(label),
            { target: { value } }
        );
    }
}

beforeEach(() => {
    vi.resetAllMocks();
    sessionStorage.clear();

    api.get.mockResolvedValue({
        data: {
            events: [event]
        }
    });
});

afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    sessionStorage.clear();
});

describe("Admin Dashboard", () => {

    test("should display upcoming events", async () => {
        renderAdmin();

        expect(
            await screen.findByText("Music Festival")
        ).toBeTruthy();

        expect(api.get).toHaveBeenCalledWith(
            "/events",
            config
        );
    });

    test("should create a new event", async () => {
        api.post.mockResolvedValue({
            data: {
                event: {
                    ...event,
                    id: 2,
                    eventCode: "EVT-002",
                    name: "Tech Conference",
                    category: "Conference",
                    venue: "Convention Centre",
                    ticketPrice: 750,
                    availableSeats: 50
                }
            }
        });

        renderAdmin();

        const dialog = await openCreateForm();

        fillEventForm(dialog);

        fireEvent.click(
            within(dialog).getByRole("button", {
                name: "Create event"
            })
        );

        await screen.findByText(
            "Event created successfully"
        );

        expect(api.post).toHaveBeenCalledWith(
            "/events",
            {
                eventCode: "EVT-002",
                name: "Tech Conference",
                venue: "Convention Centre",
                category: "Conference",
                dateTime: new Date(
                    "2099-12-25T10:00"
                ).toISOString(),
                ticketPrice: 750,
                availableSeats: 50
            },
            config
        );

        expect(
            screen.getByText("Tech Conference")
        ).toBeTruthy();
    });

    test("should edit event details", async () => {
        api.put.mockResolvedValue({
            data: {
                event: {
                    ...event,
                    name: "Grand Music Festival"
                }
            }
        });

        renderAdmin();

        fireEvent.click(
            await screen.findByRole("button", {
                name: "Edit Music Festival"
            })
        );

        const dialog = screen.getByRole("dialog");

        fireEvent.change(
            within(dialog).getByLabelText("Event name"),
            {
                target: {
                    value: "Grand Music Festival"
                }
            }
        );

        fireEvent.click(
            within(dialog).getByRole("button", {
                name: "Save changes"
            })
        );

        await screen.findByText(
            "Event updated successfully"
        );

        expect(api.put).toHaveBeenCalledWith(
            "/events/1",
            expect.objectContaining({
                name: "Grand Music Festival"
            }),
            config
        );

        expect(
            api.put.mock.calls[0][1]
        ).not.toHaveProperty("availableSeats");

        expect(
            screen.getByText("Grand Music Festival")
        ).toBeTruthy();
    });

    test("should delete an event after confirmation", async () => {
        vi.spyOn(window, "confirm")
            .mockReturnValue(true);

        api.delete.mockResolvedValue({
            data: {
                message: "Event deleted successfully"
            }
        });

        renderAdmin();

        fireEvent.click(
            await screen.findByRole("button", {
                name: "Delete Music Festival"
            })
        );

        await screen.findByText(
            "Event deleted successfully"
        );

        expect(api.delete).toHaveBeenCalledWith(
            "/events/1",
            config
        );

        expect(
            screen.queryByText("Music Festival")
        ).toBeNull();
    });

    test("should add seats to an event", async () => {
        api.post.mockResolvedValue({
            data: {
                event: {
                    ...event,
                    availableSeats: 15
                }
            }
        });

        renderAdmin();

        fireEvent.click(
            await screen.findByRole("button", {
                name: "Add seats to Music Festival"
            })
        );

        const dialog = screen.getByRole("dialog");

        fireEvent.change(
            within(dialog).getByLabelText("Number of seats"),
            { target: { value: "5" } }
        );

        fireEvent.click(
            within(dialog).getByRole("button", {
                name: "Add seats"
            })
        );

        await screen.findByText(
            "Seats added successfully"
        );

        expect(api.post).toHaveBeenCalledWith(
            "/events/1/add-seats",
            { seats: 5 },
            config
        );

        const row = screen
            .getByText("Music Festival")
            .closest("tr");

        expect(
            within(row).getByText("15")
        ).toBeTruthy();
    });

    test("should reject zero additional seats", async () => {
        renderAdmin();

        fireEvent.click(
            await screen.findByRole("button", {
                name: "Add seats to Music Festival"
            })
        );

        const dialog = screen.getByRole("dialog");

        fireEvent.change(
            within(dialog).getByLabelText("Number of seats"),
            { target: { value: "0" } }
        );

        expect(
            within(dialog).getByRole("button", {
                name: "Add seats"
            }).disabled
        ).toBe(true);

        expect(api.post).not.toHaveBeenCalled();
    });

    test("should display backend validation errors", async () => {
        api.post.mockRejectedValue({
            response: {
                data: {
                    message: "Event code already exists"
                }
            }
        });

        renderAdmin();

        const dialog = await openCreateForm();

        fillEventForm(dialog);

        fireEvent.click(
            within(dialog).getByRole("button", {
                name: "Create event"
            })
        );

        const error = await screen.findByRole("alert");

        expect(error.textContent).toContain(
            "Event code already exists"
        );

        expect(
            screen.getByRole("dialog")
        ).toBeTruthy();
    });

});

describe("Admin Route Protection", () => {

    test("should allow admins to access the dashboard", async () => {
        renderRoute("ADMIN");

        expect(
            await screen.findByRole("heading", {
                name: "Admin Dashboard",
                exact: true
            })
        ).toBeTruthy();

        expect(
            screen.getByRole("link", {
                name: "Admin Panel"
            })
        ).toBeTruthy();
    });

    test("should prevent normal users accessing admin dashboard", async () => {
        renderRoute("USER");

        expect(
            await screen.findByRole("heading", {
                name: "Upcoming events"
            })
        ).toBeTruthy();

        expect(
            screen.queryByRole("link", {
                name: "Admin Panel"
            })
        ).toBeNull();
    });

    test("should redirect unauthenticated users to login", async () => {
        renderRoute(null);

        expect(
            await screen.findByRole("heading", {
                name: "Sign in to Eventify"
            })
        ).toBeTruthy();
    });

});
