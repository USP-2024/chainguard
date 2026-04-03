import { createContext, useContext, useEffect, useMemo, useState } from "react";

const STORAGE_KEY = "cg-latest-analysis";
const AnalysisStoreContext = createContext(null);

function safeParse(raw) {
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function AnalysisStoreProvider({ children }) {
  const [analysisState, setAnalysisState] = useState(() => {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? safeParse(raw) : null;
    return parsed && parsed.result ? parsed : { result: null, filename: null, demo: false };
  });

  useEffect(() => {
    if (analysisState?.result) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(analysisState));
    }
  }, [analysisState]);

  const value = useMemo(
    () => ({
      analysisState,
      setLatestAnalysis: (next) => {
        setAnalysisState({
          result: next?.result ?? null,
          filename: next?.filename ?? null,
          demo: Boolean(next?.demo),
        });
      },
      clearLatestAnalysis: () => {
        setAnalysisState({ result: null, filename: null, demo: false });
        window.localStorage.removeItem(STORAGE_KEY);
      },
    }),
    [analysisState]
  );

  return <AnalysisStoreContext.Provider value={value}>{children}</AnalysisStoreContext.Provider>;
}

export function useAnalysisStore() {
  const ctx = useContext(AnalysisStoreContext);
  if (!ctx) throw new Error("useAnalysisStore must be used within AnalysisStoreProvider");
  return ctx;
}

