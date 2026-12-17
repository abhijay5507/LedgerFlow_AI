import Link from "next/link";

export default function Home() {
  return (
    <main className="page-shell">
      <header className="topbar">
        <Link className="brand" href="/" aria-label="LedgerFlow home">
          <span className="brand-mark" aria-hidden="true">L</span>
          <span>LedgerFlow</span>
        </Link>
        <span className="environment-label">Local workspace</span>
      </header>
      <section className="welcome-card" aria-labelledby="welcome-title">
        <p className="eyebrow">Payroll records, made clearer</p>
        <h1 id="welcome-title">A steady start for your team&apos;s pay records.</h1>
        <p className="welcome-copy">
          LedgerFlow is ready for local development. Team, payroll, and reconciliation tools will
          appear here as they are built.
        </p>
        <div className="status-row">
          <span className="status-dot" aria-hidden="true" />
          <span>Workspace scaffold is running</span>
        </div>
      </section>
      <footer className="page-footer">A clear record for every pay decision.</footer>
    </main>
  );
}

