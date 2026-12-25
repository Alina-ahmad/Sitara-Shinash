"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [isSignup, setIsSignup] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); // stop the browser reloading the page
    setError("");
    const body = Object.fromEntries(new FormData(event.currentTarget));
    const res = await fetch(`/api/auth/${isSignup ? "signup" : "login"}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (res.ok) router.push("/constellations/orion");
    else setError((await res.json()).error);
  }

  const input = "rounded border border-slate-600 bg-slate-900 p-2";

  return (
    <main className="min-h-screen bg-slate-950 p-6 text-slate-100">
      <form onSubmit={handleSubmit} className="mx-auto mt-16 flex max-w-sm flex-col gap-3">
        <h1 className="text-3xl font-bold">Sitara Shinash</h1>
        {isSignup && <input name="name" placeholder="Name" required className={input} />}
        <input name="email" type="email" placeholder="Email" required className={input} />
        <input name="password" type="password" placeholder="Password" required className={input} />
        {error && <p className="text-red-400">{error}</p>}
        <button className="rounded bg-amber-400 p-2 font-semibold text-slate-950">
          {isSignup ? "Create account" : "Log in"}
        </button>
        <button type="button" onClick={() => setIsSignup(!isSignup)} className="underline">
          {isSignup ? "I already have an account" : "Create a new account"}
        </button>
      </form>
    </main>
  );
}