"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function RegisterPage() {
  const router = useRouter();

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleRegister(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (loading) return;

    const form = e.currentTarget;
    const data = new FormData(form);

    const fullName = String(data.get("fullName") ?? "").trim();
    const phone = String(data.get("phone") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const password = String(data.get("password") ?? "");
    const confirmPassword = String(
      data.get("confirmPassword") ?? ""
    );
    const farmName = String(data.get("farmName") ?? "").trim();

    if (password !== confirmPassword) {
      setMessage("Passwords do not match.");
      return;
    }

    if (password.length < 8) {
      setMessage("Password must contain at least 8 characters.");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const { data: authData, error } =
        await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: fullName,
              phone,
              farm_name: farmName,
            },
          },
        });

      if (error) {
        setMessage(error.message);
        return;
      }

      if (authData.session) {
        router.push("/dashboard");
        router.refresh();
      } else {
        setMessage(
          "Registration submitted. Please check your email to confirm your account, then log in."
        );
      }
    } catch {
      setMessage(
        "Registration failed. Please check your connection and try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="agri-app agri-auth">
      <section className="agri-auth-card">
        <div className="agri-brand">
          <div className="agri-logo">🌿</div>
          <h1>
            AgriSoil
            <br />
            Smart Manager
          </h1>
        </div>

        <h2>Create Your Account</h2>

        <p className="agri-auth-description">
          Join Agri-Soil Smart Manager
        </p>

        <form
          onSubmit={handleRegister}
          className="agri-register-form"
        >
          <input
            className="agri-input"
            name="fullName"
            type="text"
            placeholder="👤 Full Name"
            autoComplete="name"
            required
          />

          <input
            className="agri-input"
            name="phone"
            type="tel"
            placeholder="☎ Phone Number"
            autoComplete="tel"
            required
          />

          <input
            className="agri-input"
            name="email"
            type="email"
            placeholder="✉ Email Address"
            autoComplete="email"
            required
          />

          <input
            className="agri-input"
            name="password"
            type="password"
            placeholder="🔒 Password (minimum 8 characters)"
            autoComplete="new-password"
            required
            minLength={8}
          />

          <input
            className="agri-input"
            name="confirmPassword"
            type="password"
            placeholder="🔒 Confirm Password"
            autoComplete="new-password"
            required
          />

          <input
            className="agri-input"
            name="farmName"
            type="text"
            placeholder="🏡 Farm / Organization Name"
          />

          {message && (
            <p className="agri-form-message" role="status">
              {message}
            </p>
          )}

          <button
            className="agri-btn"
            type="submit"
            disabled={loading}
          >
            {loading ? "Creating Account..." : "Create Account →"}
          </button>
        </form>

        <div className="agri-form-footer">
          Already have an account?{" "}
          <Link href="/login">Login</Link>
        </div>
      </section>
    </main>
  );
}