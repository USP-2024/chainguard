function ScoreGauge({ score = 0 }) {
  const normalized = Math.max(0, Math.min(100, score));
  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (normalized / 100) * circumference;

  const color =
    normalized >= 80
      ? "#22c55e"
      : normalized >= 60
        ? "#eab308"
        : normalized >= 40
          ? "#f97316"
          : "#ef4444";

  return (
    <div className="relative h-40 w-40">
      <svg className="-rotate-90 h-40 w-40">
        <circle
          cx="80"
          cy="80"
          r={radius}
          stroke="#1e293b"
          strokeWidth="12"
          fill="none"
        />
        <circle
          cx="80"
          cy="80"
          r={radius}
          stroke={color}
          strokeWidth="12"
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transition: "stroke-dashoffset 700ms ease" }}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center">
        <div className="text-center">
          <p className="text-3xl font-bold">{normalized}</p>
          <p className="text-xs text-slate-400">Risk Score</p>
        </div>
      </div>
    </div>
  );
}

export default ScoreGauge;
