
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

import {
    MemoryRouter,
    Routes,
    Route
} from "react-router";

import AuthPage from "../pages/AuthPage";
import api from "../services/api";

vi.mock("../services/api", () => ({
    default: {
        post: vi.fn()
    }
}));

beforeEach(() => {
    vi.resetAllMocks();
});

afterEach(cleanup);

function renderPage(mode, onLogin = vi.fn()) {
    return render(
        <MemoryRouter initialEntries={[`/${mode}`]}>
            <Routes>
                <Route
                    path={`/${mode}`}
                    element={
                        <AuthPage
                            mode={mode}
                            onLogin={onLogin}
                        />
                    }
                />

                {mode === "register" && (
                    <Route
                        path="/login"
                        element={<h1>Login page</h1>}
                    />
                )}

                <Route
                    path="/events"
                    element={<h1>Events page</h1>}
                />
            </Routes>
        </MemoryRouter>
    );
}

describe("Authentication UI", () => {
    test("should login successfully", async () => {
        const onLogin = vi.fn();

        const session = {
            token: "test-token",
            user: {
                id: 1,
                name: "Test User",
                role: "USER"
            }
        };

        api.post.mockResolvedValue({
            data: session
        });

        renderPage("login", onLogin);

        fireEvent.change(
            screen.getByLabelText("Email address"),
            { target: { value: "demo@example.com" } }
        );

        fireEvent.change(
            screen.getByLabelText("Password"),
            { target: { value: "Password123" } }
        );

        fireEvent.click(
            screen.getByRole("button", { name: "Sign in" })
        );

        await waitFor(() => {
            expect(onLogin).toHaveBeenCalledWith(session);
        });

        expect(api.post).toHaveBeenCalledWith(
            "/auth/login",
            {
                email: "demo@example.com",
                password: "Password123"
            }
        );

        expect(
            await screen.findByText("Events page")
        ).toBeTruthy();
    });

    test("should show invalid login error", async () => {
        api.post.mockRejectedValue({
            response: {
                data: {
                    message: "Invalid email or password"
                }
            }
        });

        renderPage("login");

        fireEvent.change(
            screen.getByLabelText("Email address"),
            { target: { value: "demo@example.com" } }
        );

        fireEvent.change(
            screen.getByLabelText("Password"),
            { target: { value: "WrongPassword" } }
        );

        fireEvent.click(
            screen.getByRole("button", { name: "Sign in" })
        );

        const error = await screen.findByRole("alert");

        expect(error.textContent).toContain(
            "Invalid email or password"
        );
    });

    test("should register a new user", async () => {
        api.post.mockResolvedValue({
            data: {
                message: "Registration successful"
            }
        });

        renderPage("register");

        fireEvent.change(
            screen.getByLabelText("Full name"),
            { target: { value: "Test User" } }
        );

        fireEvent.change(
            screen.getByLabelText("Email address"),
            { target: { value: "new@example.com" } }
        );

        fireEvent.change(
            screen.getByLabelText("Password"),
            { target: { value: "Password123" } }
        );

        fireEvent.click(
            screen.getByRole("button", {
                name: "Create account"
            })
        );

        expect(
            await screen.findByText("Login page")
        ).toBeTruthy();

        expect(api.post).toHaveBeenCalledWith(
            "/auth/register",
            {
                name: "Test User",
                email: "new@example.com",
                password: "Password123"
            }
        );
    });
});
