
import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router";

import {
    Ticket,
    Mail,
    LockKeyhole,
    UserRound,
    Eye,
    EyeOff,
    ArrowRight,
    LoaderCircle,
    CalendarDays,
    MapPin
} from "lucide-react";

import api from "../services/api";
import getError from "../utils/getError";

export default function AuthPage({ mode, onLogin }) {
    const isRegister = mode === "register";

    const navigate = useNavigate();
    const location = useLocation();

    const [form, setForm] = useState({
        name: "",
        email: "",
        password: ""
    });

    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    function handleChange(e) {
        setForm(previous => ({
            ...previous,
            [e.target.name]: e.target.value
        }));
    }

    async function handleSubmit(e) {
        e.preventDefault();

        setError("");
        setLoading(true);

        try {
            if (isRegister) {
                await api.post("/auth/register", {
                    name: form.name.trim(),
                    email: form.email.trim(),
                    password: form.password
                });

                navigate("/login", {
                    replace: true,
                    state: { registered: true }
                });
            } else {
                const response = await api.post("/auth/login", {
                    email: form.email.trim(),
                    password: form.password
                });

                onLogin(response.data);
                navigate("/events", { replace: true });
            }
        } catch (err) {
            setError(getError(err));
        } finally {
            setLoading(false);
        }
    }

    const inputClass =
        "w-full rounded-xl border border-slate-200 " +
        "bg-white py-3 pl-11 pr-4 text-sm outline-none " +
        "transition focus:border-violet-500 " +
        "focus:ring-4 focus:ring-violet-100";

    return (
        <main className="min-h-screen bg-white lg:grid lg:grid-cols-2">

            {/* Branding section */}
            <section className="relative hidden min-h-screen
                flex-col justify-between overflow-hidden
                bg-[#241450] p-12 text-white lg:flex">

                <div className="pointer-events-none absolute
                    -right-32 -top-32 h-96 w-96 rounded-full
                    bg-violet-600/30 blur-3xl">
                </div>

                <div className="relative flex items-center gap-3">
                    <div className="rounded-xl bg-violet-500 p-3">
                        <Ticket size={27} />
                    </div>

                    <span className="text-3xl font-bold tracking-tight">
                        Eventify.
                    </span>
                </div>

                <div className="relative">
                    <div className="mb-10 w-full max-w-sm
                        -rotate-6 rounded-3xl border border-white/20
                        bg-violet-600 p-8 shadow-2xl">

                        <div className="flex items-center justify-between">
                            <Ticket size={38} />

                            <span className="rounded-full bg-white/15
                                px-3 py-1 text-xs">
                                ADMIT ONE
                            </span>
                        </div>

                        <h2 className="mt-7 text-2xl font-bold">
                            Your next experience
                        </h2>

                        <div className="mt-4 flex items-center
                            gap-2 text-sm text-violet-100">

                            <CalendarDays size={17} />
                            Live events

                            <MapPin size={17} className="ml-3" />
                            Near you
                        </div>

                        <div className="mt-6 border-t
                            border-dashed border-white/50">
                        </div>

                        <p className="mt-4 text-sm tracking-widest">
                            EVENTIFY · ACCESS PASS
                        </p>
                    </div>

                    <h1 className="max-w-lg text-5xl
                        font-bold leading-tight">

                        Experience more.
                        <span className="block text-violet-300">
                            Make memories.
                        </span>
                    </h1>

                    <p className="mt-5 max-w-md leading-relaxed
                        text-violet-200">

                        Discover exciting events, reserve your tickets,
                        and manage every experience in one place.
                    </p>
                </div>

                <p className="relative text-sm text-violet-300">
                    Your next experience starts here.
                </p>
            </section>

            {/* Authentication form */}
            <section className="flex min-h-screen items-center
                justify-center px-6 py-12 sm:px-12">

                <div className="w-full max-w-md">

                    <div className="mb-8 flex items-center gap-2
                        text-violet-700 lg:hidden">

                        <Ticket size={28} />

                        <span className="text-2xl font-bold">
                            Eventify.
                        </span>
                    </div>

                    <p className="mb-3 text-sm font-semibold
                        tracking-wider text-violet-600">

                        {isRegister ? "GET STARTED" : "WELCOME BACK"}
                    </p>

                    <h2 className="text-3xl font-bold
                        tracking-tight text-slate-900 sm:text-4xl">

                        {isRegister
                            ? "Create your account"
                            : "Sign in to Eventify"}
                    </h2>

                    <p className="mb-8 mt-3 text-sm text-slate-500">
                        {isRegister
                            ? "Join us and discover your next experience."
                            : "Enter your details to continue."}
                    </p>

                    {error && (
                        <div role="alert" className="mb-5 rounded-xl
                            border border-red-200 bg-red-50 p-3
                            text-sm text-red-700">

                            {error}
                        </div>
                    )}

                    {!isRegister && location.state?.registered && (
                        <div className="mb-5 rounded-xl border
                            border-emerald-200 bg-emerald-50 p-3
                            text-sm text-emerald-700">

                            Account created successfully.
                            Please sign in.
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-5">

                        {isRegister && (
                            <div>
                                <label htmlFor="name"
                                    className="mb-2 block text-sm font-medium">
                                    Full name
                                </label>

                                <div className="relative">
                                    <UserRound size={18}
                                        className="absolute left-4 top-3.5
                                        text-slate-400" />

                                    <input
                                        id="name"
                                        name="name"
                                        value={form.name}
                                        onChange={handleChange}
                                        placeholder="Enter your name"
                                        className={inputClass}
                                        autoComplete="name"
                                        required
                                    />
                                </div>
                            </div>
                        )}

                        <div>
                            <label htmlFor="email"
                                className="mb-2 block text-sm font-medium">
                                Email address
                            </label>

                            <div className="relative">
                                <Mail size={18}
                                    className="absolute left-4 top-3.5
                                    text-slate-400" />

                                <input
                                    id="email"
                                    name="email"
                                    type="email"
                                    value={form.email}
                                    onChange={handleChange}
                                    placeholder="you@example.com"
                                    className={inputClass}
                                    autoComplete="email"
                                    required
                                />
                            </div>
                        </div>

                        <div>
                            <label htmlFor="password"
                                className="mb-2 block text-sm font-medium">
                                Password
                            </label>

                            <div className="relative">
                                <LockKeyhole size={18}
                                    className="absolute left-4 top-3.5
                                    text-slate-400" />

                                <input
                                    id="password"
                                    name="password"
                                    type={showPassword ? "text" : "password"}
                                    value={form.password}
                                    onChange={handleChange}
                                    placeholder="Enter your password"
                                    className={`${inputClass} pr-12`}
                                    minLength={isRegister ? 8 : undefined}
                                    autoComplete={isRegister
                                        ? "new-password"
                                        : "current-password"}
                                    required
                                />

                                <button
                                    type="button"
                                    onClick={() =>
                                        setShowPassword(previous => !previous)
                                    }
                                    aria-label={showPassword
                                        ? "Hide password"
                                        : "Show password"}
                                    className="absolute right-4 top-3.5
                                        text-slate-400">

                                    {showPassword
                                        ? <EyeOff size={18} />
                                        : <Eye size={18} />}
                                </button>
                            </div>

                            {isRegister && (
                                <p className="mt-2 text-xs text-slate-500">
                                    Use at least 8 characters.
                                </p>
                            )}
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="flex w-full items-center
                                justify-center gap-2 rounded-xl
                                bg-violet-600 py-3.5 font-semibold
                                text-white shadow-lg shadow-violet-200
                                transition hover:bg-violet-700
                                disabled:opacity-60">

                            {loading ? (
                                <>
                                    <LoaderCircle size={19}
                                        className="animate-spin" />
                                    Please wait...
                                </>
                            ) : (
                                <>
                                    {isRegister
                                        ? "Create account"
                                        : "Sign in"}
                                    <ArrowRight size={18} />
                                </>
                            )}
                        </button>
                    </form>

                    <p className="mt-8 text-center text-sm text-slate-500">
                        {isRegister
                            ? "Already have an account?"
                            : "Don't have an account?"}

                        <Link
                            to={isRegister ? "/login" : "/register"}
                            className="ml-2 font-semibold text-violet-600
                                hover:text-violet-800">

                            {isRegister ? "Sign in" : "Create account"}
                        </Link>
                    </p>

                </div>
            </section>
        </main>
    );
}
