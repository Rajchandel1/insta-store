type Variant = "overview" | "table" | "shop";

export default function AdminLoadingSkeleton({ variant }: { variant: Variant }) {
  return (
    <div className="mt-6 space-y-6" role="status" aria-label="Loading admin data">
      <span className="sr-only">Loading admin data…</span>
      {variant === "overview" && <>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2, 3, 4, 5].map((item) => <div key={item} className="rounded-3xl border border-white bg-white/75 p-5 shadow-card">
            <div className="arrlo-skeleton h-4 w-28" />
            <div className="arrlo-skeleton mt-4 h-9 w-24" />
          </div>)}
        </div>
        <div className="grid gap-6 xl:grid-cols-2">
          {[0, 1].map((item) => <div key={item} className="rounded-3xl border border-white bg-white/75 p-6 shadow-card">
            <div className="arrlo-skeleton h-7 w-40" />
            {[0, 1, 2, 3].map((line) => <div key={line} className="arrlo-skeleton mt-5 h-12 w-full" />)}
          </div>)}
        </div>
        <div className="grid gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(280px,1fr)]">
          <div className="rounded-3xl border border-white bg-white/75 p-6 shadow-card">
            <div className="arrlo-skeleton h-7 w-36" />
            <div className="arrlo-skeleton mt-6 h-64 w-full" />
          </div>
          <div className="rounded-3xl border border-white bg-white/75 p-6 shadow-card">
            <div className="arrlo-skeleton h-7 w-36" />
            {[0, 1, 2, 3, 4].map((line) => <div key={line} className="arrlo-skeleton mt-5 h-8 w-full" />)}
          </div>
        </div>
      </>}
      {variant === "table" && <div className="overflow-hidden rounded-3xl border border-white bg-white/75 p-5 shadow-card">
        <div className="arrlo-skeleton h-10 w-full" />
        {[0, 1, 2, 3, 4].map((line) => <div key={line} className="arrlo-skeleton mt-3 h-14 w-full" />)}
      </div>}
      {variant === "shop" && <>
        <div className="flex items-center justify-between rounded-3xl border border-white bg-white/75 p-6 shadow-card">
          <div className="flex items-center gap-4">
            <div className="arrlo-skeleton h-12 w-12 rounded-2xl" />
            <div><div className="arrlo-skeleton h-6 w-40" /><div className="arrlo-skeleton mt-2 h-3 w-24" /></div>
          </div>
          <div className="arrlo-skeleton h-11 w-32 rounded-full" />
        </div>
        <div className="arrlo-skeleton h-32 w-full" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[0, 1, 2, 3].map((item) => <div key={item} className="arrlo-skeleton h-28" />)}
        </div>
        <div className="grid gap-6 xl:grid-cols-2">
          {[0, 1].map((item) => <div key={item} className="rounded-3xl border border-white bg-white/75 p-6 shadow-card">
            <div className="arrlo-skeleton h-7 w-40" />
            {[0, 1, 2, 3, 4].map((line) => <div key={line} className="arrlo-skeleton mt-5 h-8 w-full" />)}
          </div>)}
        </div>
        <div className="rounded-3xl border border-white bg-white/75 p-6 shadow-card">
          <div className="arrlo-skeleton h-8 w-40" />
          {[0, 1, 2].map((line) => <div key={line} className="arrlo-skeleton mt-4 h-14 w-full" />)}
        </div>
      </>}
    </div>
  );
}
