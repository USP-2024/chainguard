import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import EmptyState from "../components/EmptyState";
import { useAnalysisStore } from "../components/AnalysisStore";

function normalizeSeverity(sev) {
  const s = String(sev ?? "").trim().toUpperCase();
  return s || "UNKNOWN";
}

function riskLabel(score) {
  const s = Number(score ?? 0);
  if (s >= 80) return "Critical";
  if (s >= 60) return "High";
  if (s >= 40) return "Medium";
  return "Low";
}

function severityColor(sev) {
  const s = String(sev ?? "").trim().toUpperCase();
  if (s === "CRITICAL") return "#ef4444"; // red-500
  if (s === "HIGH") return "#f97316"; // orange-500
  if (s === "MEDIUM") return "#eab308"; // yellow-500
  if (s === "LOW") return "#10b981"; // emerald-500
  return "#64748b"; // slate-500
}

function DonutSeverity({ rows }) {
  // rows: [{key, pct}] where pct sums to ~100
  const r = 46;
  const c = 2 * Math.PI * r;

  let cumulativePct = 0;

  return (
    <div className="flex items-center gap-4">
      <div className="relative h-[124px] w-[124px]">
        <svg viewBox="0 0 120 120" className="h-[124px] w-[124px]">
          <g transform="rotate(-90 60 60)">
            <circle
              cx="60"
              cy="60"
              r={r}
              fill="none"
              stroke="#0f172a"
              strokeWidth="12"
            />

            {rows.map((row) => {
              const seg = (row.pct / 100) * c;
              const dasharray = `${seg} ${c - seg}`;
              const dashoffset = -(cumulativePct / 100) * c;
              cumulativePct += row.pct;
              return (
                <circle
                  key={row.key}
                  cx="60"
                  cy="60"
                  r={r}
                  fill="none"
                  stroke={severityColor(row.key)}
                  strokeWidth="12"
                  strokeDasharray={dasharray}
                  strokeDashoffset={dashoffset}
                  strokeLinecap="round"
                />
              );
            })}
          </g>
        </svg>

        <div className="absolute inset-0 grid place-items-center">
          <div className="text-center">
            <div className="text-xs text-slate-400">Risk</div>
            <div className="text-xl font-bold text-accent">
              {rows.find((r0) => r0.key === "CRITICAL")?.pct ?? 0}
              <span className="text-sm font-semibold text-slate-400">%</span>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-2">
        {rows.map((r0) => (
          <div key={r0.key} className="flex items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2">
              <span
                className="inline-block h-2.5 w-2.5 rounded-full"
                style={{ background: severityColor(r0.key) }}
              />
              <span className="text-slate-200">{r0.key}</span>
            </div>
            <span className="text-slate-400">
              {r0.pct}% ({r0.count})
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function CoverageBar({ label, valuePct, color }) {
  const pct = Math.max(0, Math.min(100, valuePct ?? 0));
  return (
    <div className="rounded-xl border border-slate-800 bg-bg/20 p-3">
      <div className="flex items-center justify-between text-xs">
        <span className="text-slate-200">{label}</span>
        <span className="text-slate-400">{pct}%</span>
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-800">
        <div
          className="h-full rounded-full"
          style={{ width: `${pct}%`, background: color }}
        />
      </div>
    </div>
  );
}

function Insights() {
  const location = useLocation();
  const { state } = location;
  const navigate = useNavigate();
  const { analysisState, setLatestAnalysis } = useAnalysisStore();
  const result = state?.result ?? analysisState?.result;
  const filename = state?.filename ?? analysisState?.filename;

  useEffect(() => {
    if (!state?.result) return;

    const sameFilename = (analysisState?.filename || "") === (state.filename || "");
    const sameDemo = Boolean(analysisState?.demo) === Boolean(state.demo);
    const sameScore =
      Number(analysisState?.result?.score ?? -1) === Number(state?.result?.score ?? -2);
    const sameIssueCount =
      (analysisState?.result?.issues?.length || 0) === (state?.result?.issues?.length || 0);

    if (sameFilename && sameDemo && sameScore && sameIssueCount) return;

    setLatestAnalysis({
      result: state.result,
      filename: state.filename,
      demo: Boolean(state.demo),
    });
  }, [analysisState, setLatestAnalysis, state]);

  if (!result) {
    return (
      <section className="mx-auto max-w-6xl px-4 py-12">
        <EmptyState />
        <p className="mt-4 text-sm text-slate-400">
          Open this page from the results screen to see contract-level analytics.
        </p>
        <Link to="/" className="mt-4 inline-block text-accent">
          Go back to analyze
        </Link>
      </section>
    );
  }

  const issues = Array.isArray(result.issues) ? result.issues : [];
  const explanations = Array.isArray(result.explanations) ? result.explanations : [];
  const score = Number(result.score ?? 0);
  const classification = result.classification || "Unknown";

  const analytics = useMemo(() => {
    const severities = { CRITICAL: 0, HIGH: 0, MEDIUM: 0, LOW: 0, UNKNOWN: 0 };
    const ruleCounts = {};
    const typeCounts = {};
    const ruleSeverityPairs = [];

    for (const issue of issues) {
      const sev = normalizeSeverity(issue.severity);
      severities[sev] = (severities[sev] || 0) + 1;

      const rule = issue.rule || "UNSPECIFIED_RULE";
      ruleCounts[rule] = (ruleCounts[rule] || 0) + 1;

      const type = issue.type || "UNSPECIFIED_TYPE";
      typeCounts[type] = (typeCounts[type] || 0) + 1;

      ruleSeverityPairs.push({
        rule,
        type,
        severity: sev,
      });
    }

    const totalIssues = issues.length;
    const severityRows = ["CRITICAL", "HIGH", "MEDIUM", "LOW", "UNKNOWN"].map((k) => {
      const count = severities[k] || 0;
      const pct = totalIssues === 0 ? 0 : Math.round((count / totalIssues) * 100);
      return { key: k, count, pct };
    });

    const topRules = Object.entries(ruleCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 7);

    const topTypes = Object.entries(typeCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 7);

    const hasFix = (e) => String(e?.fix || "").trim().length > 0;
    const hasImpact = (e) => String(e?.impact || "").trim().length > 0;
    const hasWhy = (e) => String(e?.why || "").trim().length > 0;

    const totalExplanations = explanations.length;
    const fixCoverage =
      totalExplanations === 0 ? 0 : Math.round((explanations.filter(hasFix).length / totalExplanations) * 100);
    const impactCoverage =
      totalExplanations === 0 ? 0 : Math.round((explanations.filter(hasImpact).length / totalExplanations) * 100);
    const whyCoverage =
      totalExplanations === 0 ? 0 : Math.round((explanations.filter(hasWhy).length / totalExplanations) * 100);

    const topSeverity = severityRows
      .slice()
      .sort((a, b) => b.count - a.count)[0]?.key;

    const topType = topTypes[0]?.[0] || "UNSPECIFIED_TYPE";
    const topRule = topRules[0]?.[0] || "UNSPECIFIED_RULE";

    return {
      severities,
      severityRows,
      totalIssues,
      topRules,
      topTypes,
      fixCoverage,
      impactCoverage,
      whyCoverage,
      topSeverity,
      topType,
      topRule,
    };
  }, [issues, explanations]);

  const [selectedTip, setSelectedTip] = useState(null);
  const tips = useMemo(() => {
    // Pick up to 4 fixes to show quickly in Insights.
    return (Array.isArray(explanations) ? explanations : [])
      .filter((e) => String(e?.fix || "").trim().length > 0)
      .slice(0, 4)
      .map((e, idx) => ({
        id: `${idx}-${e.rule_triggered || e.issue || "tip"}`,
        issue: e.issue || "Issue",
        severity: e.severity || "UNKNOWN",
        rule: e.rule_triggered || "UNSPECIFIED_RULE",
        fix: e.fix,
        why: e.why,
      }));
  }, [explanations]);

  const scorePill = useMemo(() => {
    const label = riskLabel(score);
    const c = severityColor(label.toUpperCase());
    return { label, color: c };
  }, [score]);

  return (
    <section className="mx-auto max-w-6xl space-y-6 px-4 py-10">
      <div className="rounded-2xl border border-violet-500/30 bg-gradient-to-r from-violet-500/15 via-fuchsia-500/10 to-cyan-400/10 p-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-xs font-semibold tracking-wide text-violet-200">INSIGHTS LAB</p>
            <h2 className="mt-1 text-2xl font-bold text-slate-100">
              Advanced Contract Analytics Dashboard
            </h2>
            <p className="mt-1 text-sm text-slate-300">
              This page is intentionally different from Results and focuses only on visual analysis.
            </p>
          </div>
          <div className="rounded-xl border border-violet-400/30 bg-violet-400/10 px-3 py-2 text-xs text-violet-200">
            Current route: {location.pathname}
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm text-slate-400">Analytics for</p>
          <h1 className="text-3xl font-bold">{filename || "uploaded.sol"}</h1>
          <p className="mt-1 text-sm text-slate-300">
            Classification: <span className="font-semibold text-accent">{classification}</span>
          </p>
        </div>
        <button
          onClick={() => navigate("/results", { state: { result, filename, demo: analysisState?.demo } })}
          className="rounded-xl border border-slate-800 bg-bg/20 px-4 py-2 text-sm text-slate-200 hover:bg-bg/35"
        >
          Back to results
        </button>
      </div>

      <div className="grid gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-800 bg-panel p-4 lg:col-span-2">
          <p className="text-xs text-slate-400">Risk posture</p>
          <div className="mt-2 flex items-center justify-between gap-4">
            <div>
              <div className="text-3xl font-bold text-accent">{score}</div>
              <div className="mt-1 text-sm text-slate-300">
                Score range indicates <span className="font-semibold">{scorePill.label}</span> risk posture.
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-bg/20 px-3 py-2 text-right">
              <div className="text-xs text-slate-400">Primary severity</div>
              <div className="mt-1 text-sm font-semibold text-slate-100">{analytics.topSeverity || "UNKNOWN"}</div>
            </div>
          </div>

          <div className="mt-4 h-3 overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full rounded-full"
              style={{ width: `${Math.min(100, Math.max(0, score))}%`, background: severityColor(analytics.topSeverity) }}
            />
          </div>

          <div className="mt-3 flex items-center justify-between text-xs text-slate-400">
            <span>Low</span>
            <span>Medium</span>
            <span>High</span>
            <span>Critical</span>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-panel p-4">
          <p className="text-xs text-slate-400">Total issues</p>
          <p className="mt-1 text-3xl font-bold text-slate-100">{analytics.totalIssues}</p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-panel p-4">
          <p className="text-xs text-slate-400">Top issue type</p>
          <p className="mt-1 text-sm font-semibold text-slate-100">{analytics.topType}</p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-panel p-4">
          <p className="text-xs text-slate-400">Top rule</p>
          <p className="mt-1 text-sm font-semibold text-slate-100">{analytics.topRule}</p>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-800 bg-panel p-5">
          <h2 className="text-lg font-semibold">Severity distribution (donut)</h2>
          <p className="mt-1 text-sm text-slate-400">
            How many detected issues fall into each severity bucket.
          </p>
          <div className="mt-4">
            <DonutSeverity
              rows={analytics.severityRows.map((r0) => ({
                key: r0.key,
                count: r0.count,
                pct: r0.pct,
              }))}
            />
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-panel p-5">
          <h2 className="text-lg font-semibold">Explanation coverage</h2>
          <p className="mt-1 text-sm text-slate-400">
            Confidence that the backend provided actionable explanation fields.
          </p>

          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <CoverageBar
              label="Fix"
              valuePct={analytics.fixCoverage}
              color={severityColor("HIGH")}
            />
            <CoverageBar
              label="Impact"
              valuePct={analytics.impactCoverage}
              color={severityColor("MEDIUM")}
            />
            <CoverageBar
              label="Why"
              valuePct={analytics.whyCoverage}
              color={severityColor("LOW")}
            />
          </div>

          {tips.length > 0 ? (
            <div className="mt-5">
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-sm font-semibold">Top fix tips</h3>
                <span className="text-xs text-slate-400">click to expand</span>
              </div>

              <div className="mt-3 space-y-2">
                {tips.map((t) => {
                  const active = selectedTip === t.id;
                  return (
                    <button
                      key={t.id}
                      onClick={() => setSelectedTip(active ? null : t.id)}
                      className="w-full rounded-xl border border-slate-800 bg-bg/20 p-3 text-left hover:bg-bg/35"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <div className="truncate text-sm font-semibold text-slate-100">
                            {t.issue}
                          </div>
                          <div className="mt-1 truncate text-xs text-slate-400">
                            Rule: {t.rule}
                          </div>
                        </div>
                        <span
                          className="inline-flex h-2.5 w-2.5 rounded-full"
                          style={{ background: severityColor(t.severity) }}
                          aria-hidden="true"
                        />
                      </div>
                      {active ? (
                        <div className="mt-3">
                          <div className="text-xs text-slate-400">Fix</div>
                          <div className="mt-1 text-sm font-semibold text-accent">{t.fix}</div>
                          {t.why ? (
                            <>
                              <div className="mt-2 text-xs text-slate-400">Why</div>
                              <div className="mt-1 text-sm text-slate-300">{t.why}</div>
                            </>
                          ) : null}
                        </div>
                      ) : null}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-800 bg-panel p-5">
          <h2 className="text-lg font-semibold">Most frequent issue types</h2>
          <p className="mt-1 text-sm text-slate-400">
            Helps you identify which secure-coding area needs the most attention.
          </p>

          {analytics.topTypes.length === 0 ? (
            <p className="mt-4 text-sm text-slate-400">No issue types available.</p>
          ) : (
            <div className="mt-4 space-y-3">
              {analytics.topTypes.map(([type, count]) => {
                const pct =
                  analytics.totalIssues === 0
                    ? 0
                    : Math.round((count / analytics.totalIssues) * 100);
                return (
                  <div key={type} className="rounded-xl border border-slate-800 bg-bg/20 p-3">
                    <div className="flex items-center justify-between gap-3 text-xs">
                      <span className="truncate font-semibold text-slate-200">{type}</span>
                      <span className="text-slate-400">
                        {count} ({pct}%)
                      </span>
                    </div>
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-800">
                      <div
                        className="h-full rounded-full bg-accent/70"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-slate-800 bg-panel p-5">
          <h2 className="text-lg font-semibold">Top rules triggered</h2>
          <p className="mt-1 text-sm text-slate-400">
            Shows which backend rules were most active for this contract.
          </p>

          {analytics.topRules.length === 0 ? (
            <p className="mt-4 text-sm text-slate-400">No rule triggers available.</p>
          ) : (
            <div className="mt-4 space-y-3">
              {analytics.topRules.map(([rule, count]) => {
                const pct =
                  analytics.totalIssues === 0
                    ? 0
                    : Math.round((count / analytics.totalIssues) * 100);
                return (
                  <div key={rule} className="rounded-xl border border-slate-800 bg-bg/20 p-3">
                    <div className="flex items-center justify-between gap-3 text-xs">
                      <span className="truncate font-semibold text-slate-200">{rule}</span>
                      <span className="text-slate-400">
                        {count} ({pct}%)
                      </span>
                    </div>
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-800">
                      <div
                        className="h-full rounded-full bg-accent/70"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export default Insights;
