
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

import MyBookingsPage from "../pages/MyBookingsPage";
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

const booking = {
    id: 1,
    tickets: 2,
    totalPrice: 1000,
    status: "CONFIRMED",
    bookedAt: new Date().toISOString(),
    eventDeleted: false,
    event: {
        id: 1,
        name: "Music Festival",
        venue: "City Arena",
        dateTime: new Date(
            Date.now() + 86400000
        ).toISOString()
    }
};

beforeEach(() => {
    vi.resetAllMocks();

    api.get.mockResolvedValue({
        data: {
            bookings: [booking]
        }
    });
});

afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
});

describe("My Bookings", () => {

    test("should display personal bookings", async () => {
        render(<MyBookingsPage token="test-token" />);

        expect(
            await screen.findByText("Music Festival")
        ).toBeTruthy();

        expect(
            screen.getByText("CONFIRMED")
        ).toBeTruthy();

        expect(api.get).toHaveBeenCalledWith(
            "/bookings/me",
            {
                headers: {
                    Authorization: "Bearer test-token"
                }
            }
        );
    });

    test("should cancel a confirmed booking", async () => {
        vi.spyOn(window, "confirm").mockReturnValue(true);

        api.post.mockResolvedValue({
            data: {
                booking: {
                    ...booking,
                    status: "CANCELLED"
                }
            }
        });

        render(<MyBookingsPage token="test-token" />);

        fireEvent.click(
            await screen.findByRole("button", {
                name: "Cancel booking"
            })
        );

        await screen.findByText("CANCELLED");

        expect(api.post).toHaveBeenCalledWith(
            "/bookings/1/cancel",
            {},
            {
                headers: {
                    Authorization: "Bearer test-token"
                }
            }
        );

        await waitFor(() => {
            expect(
                screen.getByRole("button", {
                    name: "Cancelled"
                }).disabled
            ).toBe(true);
        });
    });

});
