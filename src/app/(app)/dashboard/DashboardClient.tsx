"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { supabase } from "@/lib/supabase";

type Field = {
  id: number;
  name: string;
  crop: string;
  moisture: number | null;
  ph: number | null;
  temperature: number | null;
  ec: number | null;
  status: string;
};

type View =
  | "Overview"
  | "My Fields"
  | "Crop Management"
  | "Soil Monitoring"
  | "Irrigation"
  | "Nutrients"
  | "Alerts"
  | "Reports";

const navigation: { name: View; icon: string }[] = [
  { name: "Overview", icon: "⌂" },
  { name: "My Fields", icon: "▦" },
  { name: "Crop Management", icon: "🌱" },
  { name: "Soil Monitoring", icon: "◉" },
  { name: "Irrigation", icon: "💧" },
  { name: "Nutrients", icon: "♧" },
  { name: "Alerts", icon: "🔔" },
  { name: "Reports", icon: "▤" },
];

const crops = [
  "Maize",
  "Beans",
  "Tomato",
  "Irish Potato",
  "Onion",
  "Carrot",
  "Mushroom",
  "Other",
];

export default function DashboardClient() {
  const [activeView, setActiveView] = useState<View>("Overview");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [fieldName, setFieldName] = useState("");
  const [crop, setCrop] = useState("Maize");
  const [showForm, setShowForm] = useState(false);

  const [fields, setFields] = useState<Field[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // Load fields from Supabase
  useEffect(() => {
    let cancelled = false;

    async function loadFields() {
      setLoading(true);

      try {
        const {
          data: { user },
          error: authError,
        } = await supabase.auth.getUser();

        if (cancelled) return;

        if (authError || !user) {
          setFields([]);
          setErrorMessage(
            "Please log in with Supabase authentication to access your fields."
          );
          return;
        }

        const { data, error } = await supabase
          .from("fields")
          .select(
            "id, name, crop, moisture, ph, temperature, ec, status"
          )
          .eq("user_id", user.id)
          .order("created_at", { ascending: false });

        if (cancelled) return;

        if (error) {
          setErrorMessage(error.message);
          return;
        }

        setFields((data ?? []) as Field[]);
        setErrorMessage("");
      } catch {
        if (!cancelled) {
          setErrorMessage("Unable to load fields from Supabase.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void loadFields();

    return () => {
      cancelled = true;
    };
  }, []);

  // Calculate average measurements
  const average = (key: "moisture" | "ph") => {
    const readings = fields
      .map((field) => field[key])
      .filter(
        (value): value is number =>
          typeof value === "number" && Number.isFinite(value)
      );

    if (!readings.length) return "--";

    const result =
      readings.reduce((total, value) => total + value, 0) /
      readings.length;

    return key === "ph"
      ? result.toFixed(1)
      : `${Math.round(result)}%`;
  };

  // Identify low-moisture fields
  const alerts = useMemo(
    () =>
      fields.filter(
        (field) =>
          field.moisture !== null && field.moisture < 30
      ),
    [fields]
  );

  // Save a new field to Supabase
  async function addField(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!fieldName.trim() || saving || loading) return;

    setSaving(true);
    setErrorMessage("");

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();
      console.log("Supabase user:", user?.id ?? "Not authenticated");
console.log("Authentication error:", authError?.message ?? "None");


      if (authError || !user) {
        setErrorMessage(
          "Please log in before registering an agricultural field."
        );
        return;
      }

      const { data, error } = await supabase
        .from("fields")
        .insert({
          user_id: user.id,
          name: fieldName.trim(),
          crop,
          moisture: null,
          ph: null,
          temperature: null,
          ec: null,
          status: "Awaiting sensors",
        })
        .select(
          "id, name, crop, moisture, ph, temperature, ec, status"
        )
        .single();

      if (error) {
        setErrorMessage(error.message);
        return;
      }

      setFields((previous) => [data as Field, ...previous]);

      setFieldName("");
      setCrop("Maize");
      setShowForm(false);
      setActiveView("My Fields");
    } catch {
      setErrorMessage(
        "Unable to save the field. Please try again."
      );
    } finally {
      setSaving(false);
    }
  }

  function selectView(view: View) {
    setActiveView(view);
    setMobileMenu(false);
    setShowForm(false);
  }

  // Reusable registration form
  function FieldForm() {
    return (
      <section className="agri-panel">
        <div className="agri-panel-heading">
          <div>
            <h2>Register New Field</h2>
            <p>Add a field to your farm.</p>
          </div>

          <button
            type="button"
            className="agri-close-btn"
            onClick={() => setShowForm(false)}
            aria-label="Close registration form"
          >
            ✕
          </button>
        </div>

        <form onSubmit={addField} className="agri-field-form">
          <label>
            Field Name
            <input
              value={fieldName}
              onChange={(e) => setFieldName(e.target.value)}
              placeholder="Example: Field B"
              required
            />
          </label>

          <label>
            Selected Crop
            <select
              value={crop}
              onChange={(e) => setCrop(e.target.value)}
            >
              {crops.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>

          <button
            type="submit"
            className="agri-primary-btn"
            disabled={saving || loading}
          >
            {saving ? "Saving..." : "Save Field"}
          </button>
        </form>
      </section>
    );
  }

  return (
    <main className="agri-dashboard">
      {/* SIDEBAR */}
      <aside
        className={`agri-sidebar ${
          mobileMenu ? "mobile-open" : ""
        }`}
      >
        <div className="agri-sidebar-brand">
          <span className="agri-brand-icon">🌿</span>
          <div>
            <strong>AgriSoil</strong>
            <small>Smart Manager</small>
          </div>
        </div>

        <p className="agri-nav-label">MAIN MENU</p>

        <nav className="agri-navigation">
          {navigation.map((item) => (
            <button
              key={item.name}
              type="button"
              onClick={() => selectView(item.name)}
              className={`agri-nav-item ${
                activeView === item.name ? "active" : ""
              }`}
            >
              <span>{item.icon}</span>
              {item.name}

              {item.name === "Alerts" &&
                alerts.length > 0 && (
                  <span className="agri-nav-count">
                    {alerts.length}
                  </span>
                )}
            </button>
          ))}
        </nav>

        <div className="agri-sidebar-footer">
          <div className="agri-status-dot" />
          <span>Agri-Soil Platform</span>
          <small>
            {loading ? "Loading data" : "Database mode"}
          </small>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <section className="agri-main">
        {/* TOP HEADER */}
        <header className="agri-topbar">
          <button
            type="button"
            className="agri-menu-button"
            onClick={() => setMobileMenu(!mobileMenu)}
            aria-label="Toggle navigation"
          >
            ☰
          </button>

          <div>
            <span className="agri-top-title">
              {activeView}
            </span>
            <small>Smart agricultural management</small>
          </div>

          <div className="agri-user">
            <span className="agri-notification">🔔</span>
            <div className="agri-avatar">F</div>
            <div className="agri-user-info">
              <strong>Farmer</strong>
              <small>Farm Manager</small>
            </div>
          </div>
        </header>

        {/* PAGE CONTENT */}
        <div className="agri-content">
          {loading && (
            <p className="agri-info" role="status">
              Loading agricultural fields...
            </p>
          )}

          {errorMessage && (
            <p className="agri-info" role="alert">
              {errorMessage}
            </p>
          )}

          {/* OVERVIEW */}
          {activeView === "Overview" && (
            <>
              <section className="agri-welcome">
                <div>
                  <span className="agri-eyebrow">
                    FARM MANAGEMENT
                  </span>

                  <h1>
                    Welcome to Agri-Soil Smart Manager
                  </h1>

                  <p>
                    Monitor your fields, understand soil
                    conditions and make better agricultural
                    decisions.
                  </p>
                </div>

                <button
                  type="button"
                  className="agri-primary-btn"
                  onClick={() => setShowForm(!showForm)}
                >
                  + Add New Field
                </button>
              </section>

              {/* STATISTICS */}
              <section className="agri-stat-grid">
                <article className="agri-stat-card">
                  <div className="agri-stat-icon green">
                    ▦
                  </div>
                  <p>Total Fields</p>
                  <h2>{fields.length}</h2>
                  <small>Registered fields</small>
                </article>

                <article className="agri-stat-card">
                  <div className="agri-stat-icon blue">
                    💧
                  </div>
                  <p>Average Soil Moisture</p>
                  <h2>{average("moisture")}</h2>
                  <small>Available readings</small>
                </article>

                <article className="agri-stat-card">
                  <div className="agri-stat-icon orange">
                    ◉
                  </div>
                  <p>Average Soil pH</p>
                  <h2>{average("ph")}</h2>
                  <small>Available readings</small>
                </article>

                <article className="agri-stat-card">
                  <div className="agri-stat-icon red">
                    🔔
                  </div>
                  <p>Active Alerts</p>
                  <h2>{alerts.length}</h2>
                  <small>Low moisture warnings</small>
                </article>
              </section>

              {showForm && <FieldForm />}

              {/* FIELD OVERVIEW */}
              <section className="agri-panel">
                <div className="agri-panel-heading">
                  <div>
                    <h2>My Agricultural Fields</h2>
                    <p>
                      Overview of your registered fields.
                    </p>
                  </div>

                  <button
                    type="button"
                    className="agri-outline-btn"
                    onClick={() => selectView("My Fields")}
                  >
                    View All →
                  </button>
                </div>

                <div className="agri-field-grid">
                  {fields.slice(0, 3).map((field) => (
                    <FieldCard
                      key={field.id}
                      field={field}
                    />
                  ))}
                </div>

                {!loading && fields.length === 0 && (
                  <p className="agri-info">
                    No agricultural fields registered yet.
                  </p>
                )}
              </section>

              {/* QUICK ACCESS */}
              <section className="agri-panel">
                <h2>Quick Access</h2>

                <div className="agri-quick-grid">
                  {navigation.slice(2).map((item) => (
                    <button
                      key={item.name}
                      type="button"
                      className="agri-quick-item"
                      onClick={() => selectView(item.name)}
                    >
                      <span>{item.icon}</span>
                      <strong>{item.name}</strong>
                      <small>Open section →</small>
                    </button>
                  ))}
                </div>
              </section>
            </>
          )}

          {/* MY FIELDS */}
          {activeView === "My Fields" && (
            <>
              <section className="agri-welcome">
                <div>
                  <h1>My Agricultural Fields</h1>
                  <p>
                    Manage and monitor your registered
                    farm fields.
                  </p>
                </div>

                <button
                  type="button"
                  className="agri-primary-btn"
                  onClick={() => setShowForm(!showForm)}
                >
                  + Add Field
                </button>
              </section>

              {showForm && <FieldForm />}

              <section className="agri-field-grid">
                {fields.map((field) => (
                  <FieldCard
                    key={field.id}
                    field={field}
                  />
                ))}
              </section>

              {!loading && fields.length === 0 && (
                <p className="agri-info">
                  No fields registered yet.
                </p>
              )}
            </>
          )}

          {/* CROP MANAGEMENT */}
          {activeView === "Crop Management" && (
            <section className="agri-panel">
              <h1>Crop Management</h1>

              <p>
                Select crops and manage their suitability
                requirements.
              </p>

              <div className="agri-quick-grid">
                {crops.map((item) => (
                  <article
                    className="agri-quick-item"
                    key={item}
                  >
                    <span>🌱</span>
                    <strong>{item}</strong>
                    <small>
                      {
                        fields.filter(
                          (field) => field.crop === item
                        ).length
                      }{" "}
                      registered fields
                    </small>
                  </article>
                ))}
              </div>
            </section>
          )}

          {/* SOIL MONITORING */}
          {activeView === "Soil Monitoring" && (
            <section className="agri-panel">
              <h1>Soil Monitoring</h1>

              <p>
                Soil measurements from your registered
                fields.
              </p>

              <div className="agri-field-grid">
                {fields.map((field) => (
                  <FieldCard
                    key={field.id}
                    field={field}
                  />
                ))}
              </div>

              <p className="agri-info">
                Moisture, pH, temperature and EC readings
                are displayed when available. NPK sensor
                integration is a future stage.
              </p>
            </section>
          )}

          {/* IRRIGATION */}
          {activeView === "Irrigation" && (
            <section className="agri-panel">
              <h1>Irrigation Management</h1>

              <p>
                Review field moisture readings before
                irrigation decisions.
              </p>

              {fields.map((field) => (
                <div
                  className="agri-reading-row"
                  key={field.id}
                >
                  <strong>{field.name}</strong>

                  <span>
                    {field.moisture === null
                      ? "No sensor reading"
                      : `${field.moisture}% moisture`}
                  </span>

                  <span>
                    {field.moisture !== null &&
                    field.moisture < 30
                      ? "Review irrigation need"
                      : "No automatic decision"}
                  </span>
                </div>
              ))}

              <p className="agri-info">
                Automatic irrigation will be enabled
                after ESP32, relay and valve integration
                and safety testing.
              </p>
            </section>
          )}

          {/* NUTRIENTS */}
          {activeView === "Nutrients" && (
            <section className="agri-panel">
              <h1>Nutrient Management</h1>

              <p>
                Nutrient assessment and fertilizer
                recommendations.
              </p>

              <div className="agri-stat-grid">
                {[
                  "Nitrogen (N)",
                  "Phosphorus (P)",
                  "Potassium (K)",
                ].map((item) => (
                  <article
                    className="agri-stat-card"
                    key={item}
                  >
                    <div className="agri-stat-icon green">
                      ♧
                    </div>

                    <p>{item}</p>
                    <h2>Pending</h2>
                    <small>
                      Requires soil NPK data
                    </small>
                  </article>
                ))}
              </div>

              <p className="agri-info">
                Fertilizer recommendations require soil
                analysis, crop requirements and nutrient
                measurements.
              </p>
            </section>
          )}

          {/* ALERTS */}
          {activeView === "Alerts" && (
            <section className="agri-panel">
              <h1>Alerts and Notifications</h1>

              <p>
                Review field conditions that may need
                attention.
              </p>

              {alerts.length === 0 ? (
                <p className="agri-info">
                  No low-moisture alerts based on
                  available readings.
                </p>
              ) : (
                alerts.map((field) => (
                  <div
                    className="agri-alert"
                    key={field.id}
                  >
                    ⚠️ {field.name}: soil moisture is
                    below 30%. Review the field before
                    irrigation.
                  </div>
                ))
              )}
            </section>
          )}

          {/* REPORTS */}
          {activeView === "Reports" && (
            <section className="agri-panel">
              <h1>Farm Reports</h1>

              <p>
                Summary of registered fields and
                available readings.
              </p>

              <div className="agri-reading-row">
                <strong>Total Fields</strong>
                <span>{fields.length}</span>
              </div>

              <div className="agri-reading-row">
                <strong>Average Moisture</strong>
                <span>{average("moisture")}</span>
              </div>

              <div className="agri-reading-row">
                <strong>Average pH</strong>
                <span>{average("ph")}</span>
              </div>

              <div className="agri-reading-row">
                <strong>Fields awaiting sensors</strong>
                <span>
                  {
                    fields.filter(
                      (field) =>
                        field.status ===
                        "Awaiting sensors"
                    ).length
                  }
                </span>
              </div>

              <p className="agri-info">
                This report summarizes agricultural
                fields retrieved from the Supabase
                database.
              </p>
            </section>
          )}

          {/* FOOTER */}
          <footer className="agri-footer">
            <span>© Agri-Soil Smart Manager</span>
            <span>
              Smarter Decisions. Healthier Soil.
              Higher Yields.
            </span>
          </footer>
        </div>
      </section>
    </main>
  );
}

// FIELD CARD
function FieldCard({ field }: { field: Field }) {
  return (
    <article className="agri-field-card">
      <div className="agri-field-card-header">
        <div>
          <h3>{field.name}</h3>
          <p>{field.crop}</p>
        </div>

        <span className="agri-field-icon">🌱</span>
      </div>

      <div className="agri-reading-row">
        <span>Soil Moisture</span>
        <strong>
          {field.moisture === null
            ? "--"
            : `${field.moisture}%`}
        </strong>
      </div>

      <div className="agri-reading-row">
        <span>Soil pH</span>
        <strong>{field.ph ?? "--"}</strong>
      </div>

      <div className="agri-reading-row">
        <span>Temperature</span>
        <strong>
          {field.temperature === null
            ? "--"
            : `${field.temperature}°C`}
        </strong>
      </div>

      <div className="agri-reading-row">
        <span>Electrical Conductivity</span>
        <strong>{field.ec ?? "--"}</strong>
      </div>

      <div className="agri-field-status">
        <span className="agri-status-dot" />
        {field.status}
      </div>
    </article>
  );
}