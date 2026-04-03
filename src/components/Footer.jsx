function Footer() {
  return (
    <footer className="border-t border-slate-800 bg-bg/30">
      <div className="mx-auto max-w-6xl px-4 py-8">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <p className="text-sm text-slate-400">
            ChainGuard • AST-based smart contract risk insights
          </p>
          <p className="text-sm text-slate-500">
            Built for demos • UI works even when backend is offline
          </p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
