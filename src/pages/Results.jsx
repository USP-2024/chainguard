import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import EmptyState from "../components/EmptyState";
import IssueCard from "../components/IssueCard";
import ScoreGauge from "../components/ScoreGauge";
import SeverityBadge from "../components/SeverityBadge";
import AnimatedNumber from "../components/AnimatedNumber";
import { useAnalysisStore } from "../components/AnalysisStore";

function normalizeSeverity(sev) {
  const s = String(sev ?? "").trim().toUpperCase();
  if (!s) return "UNKNOWN";
  return s;
}

function Results() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const { analysisState, setLatestAnalysis } = useAnalysisStore();

  const result = state?.result ?? analysisState?.result;
  const filename = state?.filename ?? analysisState?.filename;
  const demo = Boolean(state?.demo ?? analysisState?.demo);

  const [activeTab, setActiveTab] = useState("overview"); // overview | issues | explanations | raw
  const [severityFilter, setSeverityFilter] = useState("ALL"); // ALL | CRITICAL | HIGH | MEDIUM | LOW

  const issues = useMemo(() => {
    return Array.isArray(result?.issues) ? result.issues : [];
  }, [result]);

  const explanations = useMemo(() => {
    return Array.isArray(result?.explanations) ? result.explanations : [];
  }, [result]);

  const classification = result?.classification || "Unknown";
  const score = Number(result?.score ?? 0);

  const issuesWithNorm = useMemo(() => {
    return issues.map((i) => ({
      ...i,
      _severityNorm: normalizeSeverity(i.severity),
    }));
  }, [issues]);

  const totals = useMemo(() => {
    const t = { CRITICAL: 0, HIGH: 0, MEDIUM: 0, LOW: 0 };
    for (const i of issuesWithNorm) {
      const s = i._severityNorm;
      if (t[s] != null) t[s] += 1;
    }
    return t;
  }, [issuesWithNorm]);

  const filteredIssues = useMemo(() => {
    if (severityFilter === "ALL") return issuesWithNorm;
    return issuesWithNorm.filter((i) => i._severityNorm === severityFilter);
  }, [issuesWithNorm, severityFilter]);

  const rawJson = useMemo(() => {
    try {
      return JSON.stringify(result, null, 2);
    } catch {
      return "";
    }
  }, [result]);

  useEffect(() => {
    if (!state?.result) return;

    const sameFilename = (analysisState?.filename || "") === (state.filename || "");
    const sameDemo = Boolean(analysisState?.demo) === Boolean(state.demo);
    const sameScore =
      Number(analysisState?.result?.score ?? -1) === Number(state?.result?.score ?? -2);
    const sameIssueCount =
      (analysisState?.result?.issues?.length || 0) === (state?.result?.issues?.length || 0);

    // Avoid unnecessary store writes that can cause noisy re-renders.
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
        <Link to="/" className="mt-4 inline-block text-accent">
          Go back to analyze
        </Link>
      </section>
    );
  }

  const totalIssues = issues.length;
  const totalExplanations = explanations.length;

  const tabs = [
    { id: "overview", label: "Overview" },
    { id: "issues", label: "Issues" },
    { id: "explanations", label: "Explanations" },
    { id: "raw", label: "Raw JSON" },
  ];

  return (
    <section className="mx-auto max-w-6xl space-y-6 px-4 py-10">
      {demo ? (
        <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-amber-200">
          Demo mode: showing sample analysis results (backend could not be reached).
        </div>
      ) : null}

      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-sm text-slate-400">Analyzed Contract</p>
          <h2 className="text-2xl font-bold">{filename || "uploaded.sol"}</h2>
          <p className="mt-2 text-slate-300">
            Classification:{" "}
            <span className="font-semibold text-accent">{classification}</span>
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate("/")}
            className="rounded-xl border border-slate-800 bg-bg/20 px-4 py-2 text-sm text-slate-200 hover:bg-bg/35"
          >
            New analysis
          </button>
          <button
            onClick={() => navigate("/insights", { state: { result, filename, demo } })}
            className="rounded-xl border border-accent/40 bg-accent/10 px-4 py-2 text-sm text-accent hover:bg-accent/20"
          >
            Open insights
          </button>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-800 bg-panel p-6">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-5">
            <ScoreGauge score={score} />
            <div>
              <div className="text-sm text-slate-400">Security score</div>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-4xl font-bold text-accent">
                  <AnimatedNumber value={score} />
                </span>
                <span className="text-sm text-slate-400">/ 100</span>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <div className="rounded-xl border border-slate-800 bg-bg/20 px-3 py-2">
                  <div className="text-xs text-slate-400">Total issues</div>
                  <div className="text-lg font-semibold text-slate-100">
                    <AnimatedNumber value={totalIssues} />
                  </div>
                </div>
                <div className="rounded-xl border border-slate-800 bg-bg/20 px-3 py-2">
                  <div className="text-xs text-slate-400">Explanations</div>
                  <div className="text-lg font-semibold text-slate-100">
                    <AnimatedNumber value={totalExplanations} />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="w-full md:max-w-[420px]">
            <p className="text-sm font-semibold text-slate-200">Severity distribution</p>
            <div className="mt-3 space-y-3">
              {[
                ["CRITICAL", totals.CRITICAL, "bg-red-600/25", "border-red-500/30", "text-red-200"],
                ["HIGH", totals.HIGH, "bg-orange-600/25", "border-orange-500/30", "text-orange-200"],
                ["MEDIUM", totals.MEDIUM, "bg-yellow-600/25", "border-yellow-500/30", "text-yellow-200"],
                ["LOW", totals.LOW, "bg-emerald-600/20", "border-emerald-500/30", "text-emerald-200"],
              ].map(([key, count, barBg, border, text]) => {
                const pct = totalIssues === 0 ? 0 : Math.round((count / totalIssues) * 100);
                return (
                  <div key={key} className="rounded-xl border border-slate-800 bg-bg/20 p-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className={`${text} font-semibold`}>{key}</span>
                      <span className="text-slate-300">
                        {count} ({pct}%)
                      </span>
                    </div>
                    <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
                      <div
                        className={`h-full ${barBg} rounded-full`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id)}
            className={`rounded-xl border px-4 py-2 text-sm transition ${
              activeTab === t.id
                ? "border-accent bg-accent/10 text-accent"
                : "border-slate-800 bg-bg/20 text-slate-200 hover:bg-bg/35"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {activeTab === "overview" ? (
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-800 bg-panel p-5">
            <h3 className="text-lg font-semibold">Top findings</h3>
            <p className="mt-1 text-sm text-slate-400">
              Ranked by severity (as produced by the backend rules).
            </p>
            <div className="mt-4 space-y-3">
              {issuesWithNorm.length === 0 ? (
                <div className="rounded-xl border border-slate-800 bg-bg/20 p-4 text-emerald-300">
                  No issues detected. Contract appears secure based on current checks.
                </div>
              ) : (
                issuesWithNorm.slice(0, 4).map((issue, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-slate-800 bg-bg/20 p-4"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="font-semibold text-slate-100">
                        {issue.type || `Issue #${idx + 1}`}
                      </div>
                      <SeverityBadge level={issue.severity} />
                    </div>
                    <p className="mt-2 text-sm text-slate-300">
                      {issue.reason || issue.description || "No details provided."}
                    </p>
                    {issue.function ? (
                      <p className="mt-1 text-xs text-slate-400">Function: {issue.function}</p>
                    ) : null}
                    {issue.rule ? (
                      <p className="mt-1 text-xs text-slate-400">Rule: {issue.rule}</p>
                    ) : null}
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-panel p-5">
            <h3 className="text-lg font-semibold">Recommended next step</h3>
            <p className="mt-1 text-sm text-slate-400">
              Use the explanations to understand root cause, then apply the fix suggestions.
            </p>

            {explanations.length === 0 ? (
              <div className="mt-4 rounded-xl border border-slate-800 bg-bg/20 p-4 text-slate-300">
                No explanation objects were returned by the backend for this contract.
              </div>
            ) : (
              <div className="mt-4 space-y-3">
                {explanations.slice(0, 3).map((ex, idx) => (
                  <div key={idx} className="rounded-xl border border-slate-800 bg-bg/20 p-4">
                    <div className="flex items-center justify-between gap-3">
                      <div className="font-semibold text-slate-100">
                        {ex.issue || `Explanation #${idx + 1}`}
                      </div>
                      <SeverityBadge level={ex.severity} />
                    </div>
                    <p className="mt-2 text-sm text-slate-300">{ex.why || "No explanation provided."}</p>
                    {ex.fix ? (
                      <p className="mt-2 text-sm text-accent">
                        Fix: <span className="font-semibold">{ex.fix}</span>
                      </p>
                    ) : null}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : null}

      {activeTab === "issues" ? (
        <div className="rounded-2xl border border-slate-800 bg-panel p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-lg font-semibold">Detected issues</h3>
              <p className="mt-1 text-sm text-slate-400">
                Filter by severity to focus on what matters most.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {["ALL", "CRITICAL", "HIGH", "MEDIUM", "LOW"].map((s) => (
                <button
                  key={s}
                  onClick={() => setSeverityFilter(s)}
                  className={`rounded-xl border px-3 py-1.5 text-xs transition ${
                    severityFilter === s
                      ? "border-accent bg-accent/10 text-accent"
                      : "border-slate-800 bg-bg/20 text-slate-200 hover:bg-bg/35"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {filteredIssues.length === 0 ? (
            <div className="mt-5 rounded-xl border border-slate-800 bg-bg/20 p-4 text-slate-300">
              No issues match this severity filter.
            </div>
          ) : (
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              {filteredIssues.map((issue, idx) => (
                <IssueCard key={`${issue.rule || issue.type || idx}-${idx}`} issue={issue} idx={idx} />
              ))}
            </div>
          )}
        </div>
      ) : null}

      {activeTab === "explanations" ? (
        <div className="rounded-2xl border border-slate-800 bg-panel p-5">
          <h3 className="text-lg font-semibold">Explanations & fixes</h3>
          <p className="mt-1 text-sm text-slate-400">
            Root cause, impact, and suggested remediation for each triggered rule.
          </p>

          {explanations.length === 0 ? (
            <div className="mt-5 rounded-xl border border-slate-800 bg-bg/20 p-4 text-slate-300">
              No explanations were returned.
            </div>
          ) : (
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              {explanations.map((item, idx) => (
                <article
                  key={`${item.rule_triggered || item.issue || "explanation"}-${idx}`}
                  className="rounded-xl border border-slate-800 bg-bg/20 p-4"
                >
                  <div className="flex items-center justify-between gap-3">
                    <h4 className="font-semibold text-slate-100">
                      {item.issue || `Explanation #${idx + 1}`}
                    </h4>
                    <SeverityBadge level={item.severity} />
                  </div>

                  <p className="mt-2 text-sm text-slate-300">{item.why || "No explanation provided."}</p>

                  {item.rule_triggered ? (
                    <p className="mt-2 text-xs text-slate-400">Rule: {item.rule_triggered}</p>
                  ) : null}

                  {item.impact ? (
                    <p className="mt-2 text-sm text-amber-200">Impact: {item.impact}</p>
                  ) : null}

                  {item.fix ? (
                    <p className="mt-2 text-sm text-accent">
                      Fix: <span className="font-semibold">{item.fix}</span>
                    </p>
                  ) : null}
                </article>
              ))}
            </div>
          )}
        </div>
      ) : null}

      {activeTab === "raw" ? (
        <div className="rounded-2xl border border-slate-800 bg-panel p-5">
          <h3 className="text-lg font-semibold">Raw backend response</h3>
          <p className="mt-1 text-sm text-slate-400">
            Useful during integration/testing. This is what the UI receives from `/analyze`.
          </p>
          <div className="mt-4 max-h-[520px] overflow-auto rounded-xl border border-slate-800 bg-bg/20 p-4">
            <pre className="whitespace-pre-wrap break-words text-xs text-slate-200">
              {rawJson}
            </pre>
          </div>
        </div>
      ) : null}
    </section>
  );
}

export default Results;
