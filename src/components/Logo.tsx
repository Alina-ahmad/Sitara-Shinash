export default function Logo() {
  return (
    <div className="logo-glow flex flex-col items-center gap-2">
      <svg viewBox="0 0 24 24" className="logo-star h-8 w-8 origin-center" aria-hidden="true">
        {/* a four-pointed star */}
        <path d="M12 0 C13 8 16 11 24 12 C16 13 13 16 12 24 C11 16 8 13 0 12 C8 11 11 8 12 0Z" />
      </svg>
      <h1 className="logo-text text-3xl font-bold">Sitara Shinaas</h1>
    </div>
  );
}