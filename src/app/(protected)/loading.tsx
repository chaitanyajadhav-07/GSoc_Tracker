export default function ProtectedLoading() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-8 w-64 rounded-lg bg-[var(--muted)]" />
      <div className="grid gap-3 grid-cols-2 md:grid-cols-4 xl:grid-cols-7">
        {Array.from({ length: 7 }).map((_, i) => (
          <div
            key={i}
            className="h-24 rounded-xl border border-[var(--border)] bg-[var(--card)]"
          />
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 h-72 rounded-xl border border-[var(--border)] bg-[var(--card)]" />
        <div className="lg:col-span-5 h-72 rounded-xl border border-[var(--border)] bg-[var(--card)]" />
      </div>
    </div>
  );
}
