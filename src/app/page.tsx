
import Link from "next/link";

export default function WelcomePage() {
  return (
    <main className="agri-app agri-auth">
      <section className="agri-auth-card">
        <div className="agri-brand">
          <div className="agri-logo">🌿</div>
          <h1>AgriSoil<br />Smart Manager</h1>
          <p>
            Smarter Decisions.<br />
            Healthier Soil. Higher Yields.
          </p>
        </div>

        <div style={{ marginTop: 35 }}>
          <Link href="/register" className="agri-btn">
            Get Started →
          </Link>

          <div className="agri-form-footer">
            Already have an account?{" "}
            <Link href="/login">Login</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
