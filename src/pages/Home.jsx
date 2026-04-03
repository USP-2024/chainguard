import { useState } from "react";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  Gauge,
  ScanSearch,
  ShieldCheck,
  Sparkles,
  Upload,
  Wand2,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { analyzeContract } from "../api/analyzer";
import heroImage from "../assets/hero.png";
import Loader from "../components/Loader";
import { useToast } from "../components/ToastProvider";
import { useAnalysisStore } from "../components/AnalysisStore";

function getMockAnalysisResult() {
  // Keep this shape aligned with backend output.
  return {
    score: 70,
    classification: "Moderate Risk",
    issues: [
      {
        type: "Missing Validation",
        severity: "MEDIUM",
        reason: "No input validation found",
        function: "add",
        rule: "MISSING_REQUIRE",
      },
      {
        type: "Selfdestruct Usage",
        severity: "HIGH",
        reason: "Contract can be destroyed",
        rule: "SELFDESTRUCT_RISK",
      },
    ],
    explanations: [
      {
        issue: "Missing Validation",
        severity: "MEDIUM",
        why: "No input validation found",
        rule_triggered: "MISSING_REQUIRE",
        impact: "May cause vulnerability or inefficiency",
        fix: "Add require() validation for inputs",
      },
      {
        issue: "Selfdestruct Usage",
        severity: "HIGH",
        why: "Contract can be destroyed",
        rule_triggered: "SELFDESTRUCT_RISK",
        impact: "May cause vulnerability or inefficiency",
        fix: "Restrict selfdestruct with access control",
      },
    ],
  };
}

function Home() {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { pushToast } = useToast();
  const { setLatestAnalysis } = useAnalysisStore();

  const onAnalyze = async () => {
    if (!file) {
      pushToast({
        title: "Upload required",
        message: "Please upload a Solidity (.sol) file to analyze.",
      });
      return;
    }

    setLoading(true);
    try {
      const data = await analyzeContract(file);
      const nextState = { result: data, filename: file.name, demo: false };
      setLatestAnalysis(nextState);
      pushToast({
        title: "Analysis complete",
        message: "Security insights are ready.",
      });
      navigate("/results", { state: nextState });
    } catch (error) {
      // If backend isn't reachable yet, we still demo the UI with sample output.
      console.warn("Backend analyze failed; using demo results:", error);
      const nextState = {
        result: getMockAnalysisResult(),
        filename: file.name,
        demo: true,
      };
      setLatestAnalysis(nextState);
      pushToast({
        title: "Backend offline",
        message: "Showing demo results so you can still present the UI.",
      });
      navigate("/results", { state: nextState });
    } finally {
      setLoading(false);
    }
  };

  const onTrySample = () => {
    const nextState = {
      result: getMockAnalysisResult(),
      filename: "sample.sol",
      demo: true,
    };
    setLatestAnalysis(nextState);
    pushToast({
      title: "Loaded sample",
      message: "Demo analysis results are shown in the dashboard.",
    });
    navigate("/results", { state: nextState });
  };

  return (
    <section className="mx-auto max-w-6xl px-4 py-12">
      <div className="grid items-center gap-8 lg:grid-cols-2">
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}>
          <span className="inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent/10 px-3 py-1 text-xs text-accent">
            <Sparkles size={14} />
            End-to-end smart contract risk intelligence
          </span>
          <h1 className="mt-4 text-4xl font-bold leading-tight md:text-5xl">
            Smart Contract Security,
            <span className="text-accent"> analyzed in seconds.</span>
          </h1>
          <p className="mt-4 max-w-2xl text-slate-300">
            ChainGuard scans Solidity contracts and returns risk score,
            classification, and prioritized vulnerabilities so teams can patch
            faster before deployment.
          </p>
          <div className="mt-6 grid grid-cols-3 gap-3 text-center">
            <div className="rounded-xl border border-slate-800 bg-panel p-3">
              <p className="text-xl font-semibold text-accent">AST</p>
              <p className="text-xs text-slate-400">Core analysis</p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-panel p-3">
              <p className="text-xl font-semibold text-accent">Real-time</p>
              <p className="text-xs text-slate-400">Instant feedback</p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-panel p-3">
              <p className="text-xl font-semibold text-accent">Actionable</p>
              <p className="text-xs text-slate-400">Fix guidance</p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="relative"
        >
          <div className="absolute -inset-2 -z-10 rounded-3xl bg-gradient-to-br from-emerald-400/20 via-cyan-400/10 to-transparent blur-2xl" />
          <img
            src={heroImage}
            alt="ChainGuard visual"
            className="floaty w-full rounded-2xl border border-slate-800 bg-panel/60 object-cover p-4 shadow-glow"
          />
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="pulse-soft mt-10 rounded-2xl border border-slate-800 bg-panel p-6"
      >
        <label className="mb-2 block text-sm text-slate-400">
          Upload Contract File (.sol)
        </label>
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <label className="flex-1 cursor-pointer rounded-xl border border-slate-700 p-4 transition hover:border-accent">
            <input
              type="file"
              accept=".sol"
              className="hidden"
              onChange={(event) => setFile(event.target.files?.[0] || null)}
            />
            <div className="flex items-center gap-2 text-slate-300">
              <Upload size={18} />
              {file ? file.name : "Click to upload Solidity file"}
            </div>
          </label>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <button
              onClick={onAnalyze}
              disabled={loading}
              className="flex items-center justify-center gap-2 rounded-xl bg-neon px-5 py-3 font-semibold text-black transition hover:brightness-110 disabled:opacity-60 md:min-w-40"
            >
              <Wand2 size={16} />
              Analyze
            </button>

            <button
              onClick={onTrySample}
              disabled={loading}
              className="rounded-xl border border-slate-800 bg-bg/20 px-5 py-3 font-semibold text-slate-200 transition hover:bg-bg/35 disabled:opacity-60"
            >
              Try sample
            </button>
          </div>
        </div>
        <div className="mt-4">{loading ? <Loader /> : null}</div>
      </motion.div>

      <section className="mt-12">
        <h2 className="text-2xl font-semibold">What ChainGuard Does</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          <div className="rounded-xl border border-slate-800 bg-panel p-5">
            <ScanSearch className="mb-3 text-accent" />
            <h3 className="font-semibold">Deep Contract Scanning</h3>
            <p className="mt-2 text-sm text-slate-300">
              ChainGuard performs a structure-aware scan of Solidity contracts
              using rule-driven analysis. Instead of only pattern matching
              strings, it maps contract constructs and surfaces security signals
              tied to practical exploit classes such as unsafe logic, missing
              validation, and dangerous operational functions.
            </p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-panel p-5">
            <Gauge className="mb-3 text-accent" />
            <h3 className="font-semibold">Risk Scoring</h3>
            <p className="mt-2 text-sm text-slate-300">
              The application translates findings into a normalized risk score
              and human-readable classification so teams can triage quickly
              during audits, hackathon demos, or pre-deployment reviews. This
              score acts as a quick security posture indicator while preserving
              full issue-level transparency.
            </p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-panel p-5">
            <ShieldCheck className="mb-3 text-accent" />
            <h3 className="font-semibold">Actionable Fix Guidance</h3>
            <p className="mt-2 text-sm text-slate-300">
              Findings are accompanied by explanation and remediation guidance
              so developers can move from detection to correction in one
              workflow. Each issue can reference triggered rules, expected
              impact, and practical fix direction to reduce back-and-forth
              between security and implementation teams.
            </p>
          </div>
        </div>
      </section>

      <section className="mt-12 rounded-2xl border border-slate-800 bg-panel p-6">
        <h2 className="text-2xl font-semibold">How It Works</h2>
        <div className="mt-5 grid gap-4 md:grid-cols-3">
          {[
            "Step 1 — Input acquisition: the user uploads a Solidity source file through the frontend ingestion panel, which validates file type and creates the analysis request payload.",
            "Step 2 — Detection pipeline: the backend processes the source and executes rule checks across contract structure, then returns a scored response containing issue objects and explanation objects.",
            "Step 3 — Insight delivery: the frontend presents score, classification, severity breakdown, triggered rules, and recommended fixes across dashboard views for rapid decision-making.",
          ].map((step, index) => (
            <div
              key={step}
              className="rounded-xl border border-slate-700 bg-bg/40 p-4"
            >
              <p className="mb-2 text-xs font-semibold text-accent">
                STEP {index + 1}
              </p>
              <p className="text-sm text-slate-300">{step}</p>
            </div>
          ))}
        </div>
        <div className="mt-5 flex items-center gap-2 text-sm text-amber-300">
          <AlertTriangle size={16} />
          Demo mode is enabled automatically if backend is unavailable.
        </div>
      </section>
    </section>
  );
}

export default Home;
