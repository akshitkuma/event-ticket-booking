
import { useState } from "react";

import {
    Routes,
    Route,
    Navigate,
    Outlet
} from "react-router";

import AuthPage from "./pages/AuthPage";
import EventsPage from "./pages/EventsPage";
import MyBookingsPage from "./pages/MyBookingsPage";
import AdminPage from "./pages/AdminPage";

import Navbar from "./components/Navbar";

function readSession() {
    try {
        const saved = sessionStorage.getItem(
            "eventifySession"
        );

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

function ProtectedLayout({ session, onLogout }) {
    if (!session) {
        return <Navigate to="/login" replace />;
    }

    return (
        <div className="flex min-h-screen flex-col">

            <Navbar
                user={session.user}
                onLogout={onLogout}
            />

            <div className="flex-1">
                <Outlet />
            </div>

            <footer className="mt-12 border-t
                border-slate-200 bg-white
                px-5 py-6 text-center text-sm
                text-slate-500">

                Eventify · Discover. Book. Experience.
            </footer>

        </div>
    );
}

function AdminRoute({ user, children }) {
    if (user?.role !== "ADMIN") {
        return <Navigate to="/events" replace />;
    }

    return children;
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
                element={
                    <ProtectedLayout
                        session={session}
                        onLogout={handleLogout}
                    />
                }>

                <Route
                    path="/events"
                    element={
                        <EventsPage
                            token={session?.token}
                            user={session?.user}
                        />
                    }
                />

                <Route
                    path="/bookings"
                    element={
                        <MyBookingsPage
                            token={session?.token}
                        />
                    }
                />

                <Route
                    path="/admin"
                    element={
                        <AdminRoute user={session?.user}>
                            <AdminPage
                                token={session?.token}
                            />
                        </AdminRoute>
                    }
                />

            </Route>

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
