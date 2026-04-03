function Loader() {
  return (
    <div className="rounded-xl border border-slate-800 bg-panel p-4">
      <div className="flex items-center gap-3">
        <div className="h-2.5 w-2.5 animate-pulse rounded-full bg-accent" />
        <p className="text-sm text-slate-200">Analyzing contract…</p>
      </div>

      <div className="mt-4 space-y-2">
        <div className="h-2 w-full animate-pulse rounded bg-slate-800/60" />
        <div className="h-2 w-10/12 animate-pulse rounded bg-slate-800/60" />
        <div className="h-2 w-8/12 animate-pulse rounded bg-slate-800/60" />
      </div>
    </div>
  );
}

export default Loader;
