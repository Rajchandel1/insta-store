export default function PageLoading() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-cream px-4 py-8 text-ink" role="status" aria-label="Loading page">
      <div aria-hidden className="orbs"><span /></div>
      <div className="relative z-10 mx-auto max-w-6xl space-y-6">
        <span className="sr-only">Loading page…</span>
        <div className="rounded-3xl border border-white bg-white/75 p-5 shadow-card">
          <div className="arrlo-skeleton h-8 w-44" />
          <div className="arrlo-skeleton mt-3 h-4 w-64 max-w-full" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[0, 1, 2, 3].map((item) => <div key={item} className="arrlo-skeleton h-28" />)}
        </div>
        <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(240px,1fr)]">
          <div className="arrlo-skeleton h-72" />
          <div className="arrlo-skeleton h-72" />
        </div>
        <div className="arrlo-skeleton h-48" />
      </div>
    </main>
  );
}
