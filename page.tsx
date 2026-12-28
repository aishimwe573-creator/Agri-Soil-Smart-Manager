
import Link from "next/link";

export default function LoginPage() {
  return (
    <main className="agri-app agri-auth">
      <section className="agri-auth-card">

        {/* Application Logo */}
        <div className="agri-brand">
          <div className="agri-logo">🌿</div>
          <h1>
            AgriSoil
            <br />
            Smart Manager
          </h1>
        </div>

        <h2>Welcome Back</h2>

        <p style={{ textAlign: "center", fontSize: 13 }}>
          Login to manage your farm
        </p>

        {/* Login Fields */}
        <div style={{ marginTop: 25 }}>

          <input
            className="agri-input"
            type="text"
            placeholder="✉ Email or Phone Number"
            autoComplete="username"
            required
          />

          <input
            className="agri-input"
            type="password"
            placeholder="🔒 Password"
            autoComplete="current-password"
            required
          />

          <button
            className="agri-btn"
            type="button"
            style={{ marginTop: 15 }}
          >
            Login
          </button>

        </div>

        {/* Password Recovery */}
        <div className="agri-form-footer">
          <Link href="/forgot-password">
            Forgot Password?
          </Link>
        </div>

        {/* Registration Link */}
        <div className="agri-form-footer">
          New Farmer?{" "}
          <Link href="/register">Create Account</Link>
        </div>

      </section>
    </main>
  );
}
