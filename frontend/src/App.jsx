
import { useState } from "react";

import {
    Routes,
    Route,
    Navigate
} from "react-router";

import AuthPage from "./pages/AuthPage";
import EventsPage from "./pages/EventsPage";
import Navbar from "./components/Navbar";

function readSession() {
    try {
        const saved = sessionStorage.getItem("eventifySession");

        if (!saved) {
            return null;
        }

        const session = JSON.parse(saved);

        return session?.token && session?.user
            ? session
            : null;

    } catch {
        return null;
    }
}

export default function App() {
    const [session, setSession] = useState(readSession);

    function handleLogin(data) {
        const newSession = {
            token: data.token,
            user: data.user
        };

        sessionStorage.setItem(
            "eventifySession",
            JSON.stringify(newSession)
        );

        setSession(newSession);
    }

    function handleLogout() {
        sessionStorage.removeItem("eventifySession");
        setSession(null);
    }

    return (
        <Routes>
            <Route
                path="/"
                element={
                    <Navigate
                        to={session ? "/events" : "/login"}
                        replace
                    />
                }
            />

            <Route
                path="/login"
                element={
                    session
                        ? <Navigate to="/events" replace />
                        : <AuthPage
                            key="login"
                            mode="login"
                            onLogin={handleLogin}
                        />
                }
            />

            <Route
                path="/register"
                element={
                    session
                        ? <Navigate to="/events" replace />
                        : <AuthPage
                            key="register"
                            mode="register"
                            onLogin={handleLogin}
                        />
                }
            />

            <Route
                path="/events"
                element={
                    session ? (
                        <>
                            <Navbar
                                user={session.user}
                                onLogout={handleLogout}
                            />

                            <EventsPage
                                token={session.token}
                                user={session.user}
                            />
                        </>
                    ) : (
                        <Navigate to="/login" replace />
                    )
                }
            />

            <Route
                path="*"
                element={
                    <Navigate
                        to={session ? "/events" : "/login"}
                        replace
                    />
                }
            />
        </Routes>
    );
}
