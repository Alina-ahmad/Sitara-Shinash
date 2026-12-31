"use client";

import Link from "next/link";

export default function NavBar() {
  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.href = "/login";
  }

  return (
    <nav className="relative flex flex-wrap items-center justify-between gap-3 border-b border-panel/15 bg-panel/5 px-6 py-3 backdrop-blur-md">
      <Link href="/" className="logo-text text-xl font-bold">Sitara Shinaas</Link>
      <div className="flex gap-5">
        <Link href="/" className="hover:text-accent">Constellations</Link>
        <Link href="/calendar" className="hover:text-accent">Sky Calendar</Link>
        <Link href="/station" className="hover:text-accent">My Space Station</Link>
        <Link href="/leaderboard" className="hover:text-accent">Leaderboard</Link>
        <button onClick={logout} className="hover:text-accent">Log out</button>
      </div>
    </nav>
  );
}