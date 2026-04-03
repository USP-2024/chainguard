import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";

const ToastContext = createContext(null);

function ToastViewport({ toasts, onDismiss }) {
  return (
    <div className="pointer-events-none fixed right-4 top-20 z-50 space-y-2">
      {toasts.map((t) => (
        <div
          key={t.id}
          className="pointer-events-auto flex w-[min(420px,calc(100vw-2rem))] items-start gap-3 rounded-xl border border-slate-800 bg-panel p-3 shadow-glow"
        >
          <div className="mt-0.5">
            <span className="inline-flex h-2.5 w-2.5 rounded-full bg-accent" />
          </div>
          <div className="flex-1">
            {t.title ? (
              <p className="text-sm font-semibold text-slate-100">{t.title}</p>
            ) : null}
            <p className="mt-0.5 text-sm text-slate-300">{t.message}</p>
          </div>
          <button
            onClick={() => onDismiss(t.id)}
            className="rounded-lg border border-slate-800 bg-bg px-2 py-1 text-xs text-slate-300 hover:text-slate-100"
            aria-label="Dismiss toast"
          >
            ✕
          </button>
        </div>
      ))}
    </div>
  );
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    ({ title, message, timeoutMs = 3500 } = {}) => {
      const id = `${Date.now()}-${Math.random().toString(16).slice(2)}`;
      setToasts((prev) => [{ id, title, message }, ...prev].slice(0, 4));

      if (timeoutMs > 0) {
        window.setTimeout(() => {
          dismissToast(id);
        }, timeoutMs);
      }
    },
    [dismissToast]
  );

  const value = useMemo(() => ({ pushToast }), [pushToast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <ToastViewport toasts={toasts} onDismiss={dismissToast} />
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within ToastProvider");
  return ctx;
}

