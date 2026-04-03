function SeverityBadge({ level = "Unknown" }) {
  const normalized = String(level).trim().toUpperCase();
  const styles = {
    CRITICAL: "border-red-500/30 bg-red-600/20 text-red-300",
    HIGH: "border-orange-500/30 bg-orange-600/20 text-orange-300",
    MEDIUM: "border-yellow-500/30 bg-yellow-600/20 text-yellow-300",
    LOW: "border-emerald-500/30 bg-emerald-600/20 text-emerald-300",
  };

  const className =
    styles[normalized] || "border-slate-600 bg-slate-700/30 text-slate-200";

  return (
    <span className={`rounded-full border px-2 py-1 text-xs ${className}`}>
      {normalized}
    </span>
  );
}

export default SeverityBadge;
