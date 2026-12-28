
"use client";

import { useState } from "react";

type FarmField = {
  id: number;
  name: string;
  location: string;
  area: number;
  crop: string;
  soilType: string;
  moisture: number;
  ph: number;
  temperature: number;
  status: string;
};

export default function FieldsClient() {
  const [fields, setFields] = useState<FarmField[]>([
    {
      id: 1,
      name: "Field A",
      location: "Northern Province",
      area: 0.5,
      crop: "Maize",
      soilType: "Loam",
      moisture: 65,
      ph: 6.5,
      temperature: 24,
      status: "Healthy",
    },
    {
      id: 2,
      name: "Field B",
      location: "Southern Province",
      area: 0.8,
      crop: "Beans",
      soilType: "Clay loam",
      moisture: 38,
      ph: 6.6,
      temperature: 26,
      status: "Needs attention",
    },
  ]);

  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [selectedCrop, setSelectedCrop] = useState("All");

  const [form, setForm] = useState({
    name: "",
    location: "",
    area: "",
    crop: "Maize",
    soilType: "Loam",
  });

  const [editingId, setEditingId] = useState<number | null>(null);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!form.name.trim() || !form.location.trim() ||
        Number(form.area) <= 0) {
      return;
    }

    if (editingId !== null) {
      setFields((previous) =>
        previous.map((field) =>
          field.id === editingId
            ? {
                ...field,
                name: form.name,
                location: form.location,
                area: Number(form.area),
                crop: form.crop,
                soilType: form.soilType,
              }
            : field
        )
      );
    } else {
      const newField: FarmField = {
        id: Date.now(),
        name: form.name,
        location: form.location,
        area: Number(form.area),
        crop: form.crop,
        soilType: form.soilType,
        moisture: 0,
        ph: 0,
        temperature: 0,
        status: "Awaiting sensor data",
      };

      setFields((previous) => [...previous, newField]);
    }

    resetForm();
  }

  function resetForm() {
    setForm({
      name: "",
      location: "",
      area: "",
      crop: "Maize",
      soilType: "Loam",
    });
    setEditingId(null);
    setShowForm(false);
  }

  function editField(field: FarmField) {
    setForm({
      name: field.name,
      location: field.location,
      area: String(field.area),
      crop: field.crop,
      soilType: field.soilType,
    });

    setEditingId(field.id);
    setShowForm(true);
  }

  function deleteField(id: number) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this field?"
    );

    if (confirmed) {
      setFields((previous) =>
        previous.filter((field) => field.id !== id)
      );
    }
  }

  const filteredFields = fields.filter((field) => {
    const matchesSearch =
      field.name.toLowerCase().includes(search.toLowerCase()) ||
      field.location.toLowerCase().includes(search.toLowerCase());

    const matchesCrop =
      selectedCrop === "All" || field.crop === selectedCrop;

    return matchesSearch && matchesCrop;
  });

  return (
    <main className="fields-page">

      {/* Page Header */}
      <header className="fields-heading">
        <div>
          <span className="fields-eyebrow">FARM MANAGEMENT</span>
          <h1>My Agricultural Fields</h1>
          <p>
            Manage your farmland, crops and field information
            in one place.
          </p>
        </div>

        <button
          className="fields-add-button"
          onClick={() => {
            resetForm();
            setShowForm(true);
          }}
        >
          + Add New Field
        </button>
      </header>

      {/* Summary Cards */}
      <section className="fields-summary">

        <article className="fields-summary-card">
          <span>🌱</span>
          <p>Total Fields</p>
          <h2>{fields.length}</h2>
        </article>

        <article className="fields-summary-card">
          <span>📐</span>
          <p>Total Farm Area</p>
          <h2>
            {fields.reduce((total, field) => total + field.area, 0).toFixed(2)}
            <small> ha</small>
          </h2>
        </article>

        <article className="fields-summary-card">
          <span>🌾</span>
          <p>Different Crops</p>
          <h2>{new Set(fields.map((field) => field.crop)).size}</h2>
        </article>

        <article className="fields-summary-card">
          <span>📡</span>
          <p>Awaiting Sensor Data</p>
          <h2>
            {fields.filter((field) => field.status === "Awaiting sensor data").length}
          </h2>
        </article>

      </section>

      {/* Add / Edit Form */}
      {showForm && (
        <section className="fields-form-section">
          <div className="fields-form-heading">
            <h2>
              {editingId !== null ? "Edit Field" : "Register New Field"}
            </h2>

            <button
              type="button"
              className="fields-close-button"
              onClick={resetForm}
            >
              ✕
            </button>
          </div>

          <form onSubmit={handleSubmit} className="fields-form">

            <label>
              Field Name
              <input
                type="text"
                placeholder="e.g. Field A"
                value={form.name}
                onChange={(e) =>
                  setForm({ ...form, name: e.target.value })
                }
                required
              />
            </label>

            <label>
              Field Location
              <input
                type="text"
                placeholder="e.g. Musanze, Rwanda"
                value={form.location}
                onChange={(e) =>
                  setForm({ ...form, location: e.target.value })
                }
                required
              />
            </label>

            <label>
              Field Area (hectares)
              <input
                type="number"
                min="0.01"
                step="0.01"
                placeholder="e.g. 0.50"
                value={form.area}
                onChange={(e) =>
                  setForm({ ...form, area: e.target.value })
                }
                required
              />
            </label>

            <label>
              Selected Crop
              <select
                value={form.crop}
                onChange={(e) =>
                  setForm({ ...form, crop: e.target.value })
                }
              >
                <option>Maize</option>
                <option>Beans</option>
                <option>Tomato</option>
                <option>Irish Potato</option>
                <option>Onion</option>
                <option>Carrot</option>
                <option>Other</option>
              </select>
            </label>

            <label>
              Soil Type
              <select
                value={form.soilType}
                onChange={(e) =>
                  setForm({ ...form, soilType: e.target.value })
                }
              >
                <option>Loam</option>
                <option>Clay</option>
                <option>Sandy</option>
                <option>Clay loam</option>
                <option>Sandy loam</option>
                <option>Silty</option>
                <option>Other</option>
              </select>
            </label>

            <div className="fields-form-actions">
              <button type="button" onClick={resetForm}>
                Cancel
              </button>

              <button type="submit" className="fields-save-button">
                {editingId !== null ? "Update Field" : "Save Field"}
              </button>
            </div>

          </form>
        </section>
      )}

      {/* Search and Filter */}
      <section className="fields-toolbar">
        <input
          type="search"
          placeholder="Search field name or location..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
          value={selectedCrop}
          onChange={(e) => setSelectedCrop(e.target.value)}
        >
          <option value="All">All Crops</option>
          <option value="Maize">Maize</option>
          <option value="Beans">Beans</option>
          <option value="Tomato">Tomato</option>
          <option value="Irish Potato">Irish Potato</option>
          <option value="Onion">Onion</option>
          <option value="Carrot">Carrot</option>
        </select>
      </section>

      {/* Field Cards */}
      <section className="fields-list-section">
        <div className="fields-list-heading">
          <h2>Registered Fields</h2>
          <span>{filteredFields.length} fields displayed</span>
        </div>

        {filteredFields.length === 0 ? (
          <div className="fields-empty">
            <span>🌱</span>
            <h3>No fields found</h3>
            <p>Add a new field or change your search.</p>
          </div>
        ) : (
          <div className="fields-card-grid">

            {filteredFields.map((field) => (
              <article className="agri-field-card" key={field.id}>

                <div className="agri-field-top">
                  <div>
                    <span className="field-tag">AGRICULTURAL FIELD</span>
                    <h3>{field.name}</h3>
                    <p>📍 {field.location}</p>
                  </div>

                  <span
                    className={
                      field.status === "Healthy"
                        ? "field-status healthy"
                        : field.status === "Needs attention"
                        ? "field-status warning"
                        : "field-status pending"
                    }
                  >
                    {field.status}
                  </span>
                </div>

                <div className="field-information">
                  <div>
                    <span>Selected Crop</span>
                    <strong>🌱 {field.crop}</strong>
                  </div>

                  <div>
                    <span>Field Area</span>
                    <strong>{field.area} ha</strong>
                  </div>

                  <div>
                    <span>Soil Type</span>
                    <strong>{field.soilType}</strong>
                  </div>
                </div>

                <div className="field-sensor-readings">
                  <h4>Soil Conditions</h4>

                  <div className="field-reading">
                    <span>💧 Soil Moisture</span>
                    <strong>{field.moisture}%</strong>
                  </div>

                  <div className="field-reading">
                    <span>🧪 Soil pH</span>
                    <strong>{field.ph}</strong>
                  </div>

                  <div className="field-reading">
                    <span>🌡️ Temperature</span>
                    <strong>{field.temperature}°C</strong>
                  </div>

                  <div className="field-reading">
                    <span>⚡ Electrical Conductivity</span>
                    <strong>Not available</strong>
                  </div>
                </div>

                <p className="field-data-note">
                  {field.status === "Awaiting sensor data"
                    ? "Sensor not connected. Readings will appear after integration."
                    : "Demonstration readings – not live sensor measurements."}
                </p>

                <div className="field-card-actions">
                  <button
                    type="button"
                    onClick={() => editField(field)}
                  >
                    ✏ Edit
                  </button>

                  <button
                    type="button"
                    className="field-delete-button"
                    onClick={() => deleteField(field.id)}
                  >
                    🗑 Delete
                  </button>
                </div>

              </article>
            ))}

          </div>
        )}
      </section>

    </main>
  );
}
