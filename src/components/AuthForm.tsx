
"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import StarrySky from "@/components/StarrySky";
import Logo from "@/components/Logo";

interface AuthFormProps {
  mode: "login" | "signup";
}

export default function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();

  const isSignup = mode === "signup";

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setLoading(true);

    try {
      const body = Object.fromEntries(
        new FormData(event.currentTarget)
      );

      const res = await fetch(`/api/auth/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const data = await res.json();

      if (res.ok) {
        router.push("/constellations/orion");
        router.refresh();
      } else {
        setError(data.error || "Something went wrong.");
      }
    } catch {
      setError("Unable to connect. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  const input =
    "w-full rounded-lg border border-panel/20 bg-night/40 p-3 outline-none focus:border-accent";

  return (
    <main className="relative flex min-h-screen items-center justify-center bg-night p-6 text-ink">
      <StarrySky />

      <form
        method="post"
        onSubmit={handleSubmit}
        className="relative flex w-full max-w-sm flex-col gap-4 rounded-2xl border border-panel/15 bg-panel/5 p-8 text-center shadow-2xl backdrop-blur-md"
      >
        <Logo />

        <p className="text-sm text-muted">
          {isSignup
            ? "Start your journey through the stars"
            : "Welcome back, stargazer"}
        </p>

        {isSignup && (
          <input
            name="name"
            placeholder="Name"
            required
            className={input}
          />
        )}

        <input
          name="email"
          type="email"
          placeholder="Email"
          required
          className={input}
        />

        <div className="relative">
          <input
            name="password"
            type={showPassword ? "text" : "password"}
            placeholder="Password"
            required
            minLength={isSignup ? 8 : undefined}
            className={`${input} pr-12`}
          />

          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted transition-colors hover:text-ink"
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M3 3l18 18" />
                <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
                <path d="M9.9 5.2A10.5 10.5 0 0 1 12 5c5 0 9 7 9 7a13 13 0 0 1-2.1 2.8" />
                <path d="M6.6 6.6C4.1 8.2 3 12 3 12s4 7 9 7a9.8 9.8 0 0 0 4-.8" />
              </svg>
            ) : (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
            )}
          </button>
        </div>

        {error && (
          <p className="text-sm text-danger">{error}</p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-accent p-3 font-semibold text-accent-ink transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading
            ? "Please wait..."
            : isSignup
              ? "Create account"
              : "Log in"}
        </button>

        <Link
        href={isSignup ? "/login" : "/signup"}
        className="text-sm underline"
        >
        {isSignup
        ? "I already have an account"
        : "Create a new account"}
        </Link>
      </form>
    </main>
  );
}
