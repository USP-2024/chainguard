import SeverityBadge from "./SeverityBadge";

function IssueCard({ issue, idx }) {
  const title = issue.type || issue.title || issue.issue || `Issue #${idx + 1}`;
  const description =
    issue.reason || issue.description || issue.message || issue.why || "No details provided.";

  return (
    <article className="rounded-xl border border-slate-800 bg-panel p-4">
      <div className="mb-2 flex items-center justify-between gap-2">
        <h4 className="font-semibold">{title}</h4>
        <SeverityBadge level={issue.severity || "Unknown"} />
      </div>

      <p className="text-sm text-slate-300">{description}</p>

      {issue.function ? (
        <p className="mt-2 text-xs text-slate-400">Function: {issue.function}</p>
      ) : null}

      {issue.rule ? (
        <p className="mt-1 text-xs text-slate-400">Rule: {issue.rule}</p>
      ) : null}

      {issue.recommendation ? (
        <p className="mt-2 text-sm text-accent">Fix: {issue.recommendation}</p>
      ) : null}
    </article>
  );
}

export default IssueCard;
