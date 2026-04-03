function About() {
  return (
    <section className="mx-auto max-w-4xl px-4 py-12">
      <div className="space-y-4 rounded-2xl border border-slate-800 bg-panel p-6">
        <h1 className="text-3xl font-bold">How ChainGuard Works</h1>
        <p className="text-slate-300">
          ChainGuard parses Solidity contracts, analyzes patterns in the code
          structure, and flags vulnerabilities with severity.
        </p>
        <ul className="list-inside list-disc space-y-2 text-slate-300">
          <li>Upload contract (.sol)</li>
          <li>Backend AST/security engine scans vulnerabilities</li>
          <li>Frontend visualizes score, classification, and issue details</li>
        </ul>
      </div>
    </section>
  );
}

export default About;
