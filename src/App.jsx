import { useEffect, useMemo, useState } from "react";
import {
  createApplication,
  deleteApplication,
  fetchApplications,
  updateApplication,
} from "./api/applicationsApi";
import StatusSelector from "./components/StatusSelector";
import "./App.css";

const EMPTY_FORM = {
  companyName: "",
  jobRole: "",
  deadline: "",
  status: "Applied",
  notes: "",
  file: null,
};

function formatDateForInput(dateValue) {
  if (!dateValue) return "";
  return new Date(dateValue).toISOString().split("T")[0];
}

function formatDateForDisplay(dateValue) {
  if (!dateValue) return "—";
  return new Date(dateValue).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function getStatusBadgeClass(status) {
  const normalized = (status || "").toLowerCase();
  if (normalized.includes("interview")) return "badge badge-green";
  if (normalized.includes("technical")) return "badge badge-amber";
  if (normalized === "applied") return "badge badge-blue";
  return "badge badge-purple";
}

export default function App() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Add Job form state
  const [showAddForm, setShowAddForm] = useState(false);
  const [newForm, setNewForm] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);

  // Row Edit Mode state
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState(EMPTY_FORM);
  const [savingId, setSavingId] = useState(null);

  // Selection, search & filter
  const [selectedIds, setSelectedIds] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  useEffect(() => {
    loadApplications();
  }, []);

  async function loadApplications() {
    try {
      setLoading(true);
      setError("");
      const data = await fetchApplications();
      setApplications(data);
    } catch (err) {
      setError(err.message || "Failed to load applications");
    } finally {
      setLoading(false);
    }
  }

  const allStatuses = useMemo(() => {
    const unique = new Set(applications.map((item) => item.status).filter(Boolean));
    return ["ALL", ...Array.from(unique)];
  }, [applications]);

  const filteredApplications = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return applications.filter((app) => {
      const matchesStatus =
        statusFilter === "ALL" || app.status === statusFilter;
      const matchesQuery =
        !q ||
        app.companyName?.toLowerCase().includes(q) ||
        app.jobRole?.toLowerCase().includes(q) ||
        app.notes?.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [applications, searchQuery, statusFilter]);

  async function handleAddSubmit(e) {
    e.preventDefault();
    if (!newForm.companyName.trim() || !newForm.jobRole.trim()) return;

    try {
      setSubmitting(true);
      setError("");
      const created = await createApplication(newForm);
      setApplications((prev) => [created, ...prev]);
      setNewForm(EMPTY_FORM);
      setShowAddForm(false);
    } catch (err) {
      setError(err.message || "Failed to add job");
    } finally {
      setSubmitting(false);
    }
  }

  function startEdit(app) {
    setEditingId(app._id);
    setEditForm({
      companyName: app.companyName || "",
      jobRole: app.jobRole || "",
      deadline: formatDateForInput(app.deadline),
      status: app.status || "Applied",
      notes: app.notes || "",
      file: null,
    });
  }

  function cancelEdit() {
    setEditingId(null);
    setEditForm(EMPTY_FORM);
  }

  async function handleSaveEdit(id) {
    if (!editForm.companyName.trim() || !editForm.jobRole.trim()) {
      setError("Company name and job role are required.");
      return;
    }
    if (!editForm.status.trim()) {
      setError("Status cannot be empty.");
      return;
    }

    try {
      setSavingId(id);
      setError("");
      const updated = await updateApplication(id, editForm);
      setApplications((prev) =>
        prev.map((item) => (item._id === id ? updated : item))
      );
      cancelEdit();
    } catch (err) {
      setError(err.message || "Failed to update application");
    } finally {
      setSavingId(null);
    }
  }

  async function handleDeleteSingle(id) {
    if (!window.confirm("Delete this job application?")) return;
    try {
      setError("");
      await deleteApplication(id);
      setApplications((prev) => prev.filter((item) => item._id !== id));
      setSelectedIds((prev) => prev.filter((selectedId) => selectedId !== id));
    } catch (err) {
      setError(err.message || "Failed to delete application");
    }
  }

  async function handleDeleteSelected() {
    if (selectedIds.length === 0) return;
    if (
      !window.confirm(
        `Delete ${selectedIds.length} selected job application(s)?`
      )
    ) {
      return;
    }

    try {
      setError("");
      await Promise.all(selectedIds.map((id) => deleteApplication(id)));
      setApplications((prev) =>
        prev.filter((item) => !selectedIds.includes(item._id))
      );
      setSelectedIds([]);
    } catch (err) {
      setError(err.message || "Failed to delete selected applications");
    }
  }

  function toggleSelect(id) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  function toggleSelectAll() {
    const visibleIds = filteredApplications.map((app) => app._id);
    const allVisibleSelected =
      visibleIds.length > 0 &&
      visibleIds.every((id) => selectedIds.includes(id));

    if (allVisibleSelected) {
      setSelectedIds((prev) => prev.filter((id) => !visibleIds.includes(id)));
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...visibleIds])));
    }
  }

  return (
    <div className="container">
      <header className="header">
        <div>
          <h1>Internship & Job Tracker</h1>
          <p className="subtitle">
            Track applications, deadlines, job descriptions, interview stages, and notes.
          </p>
        </div>
        <div className="stats-pill">
          Total: <strong>{applications.length}</strong>
        </div>
      </header>

      {error && (
        <div className="alert-error" role="alert">
          <span>{error}</span>
          <button type="button" className="btn-link" onClick={() => setError("")}>
            Dismiss
          </button>
        </div>
      )}

      {/* Toolbar above the table */}
      <div className="toolbar">
        <div className="toolbar-actions">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setShowAddForm((prev) => !prev)}
          >
            {showAddForm ? "Close Form" : "+ Add Job"}
          </button>

          <button
            type="button"
            className="btn btn-danger"
            disabled={selectedIds.length === 0}
            onClick={handleDeleteSelected}
          >
            Delete Selected ({selectedIds.length})
          </button>
        </div>

        <div className="toolbar-filters">
          <input
            type="text"
            className="input"
            placeholder="Search company, role, or notes..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <select
            className="input"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            {allStatuses.map((status) => (
              <option key={status} value={status}>
                {status === "ALL" ? "All Statuses" : status}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Add Job Form */}
      {showAddForm && (
        <form className="add-form card" onSubmit={handleAddSubmit}>
          <h2>Add New Application</h2>
          <div className="form-grid">
            <label className="field">
              <span>Company Name *</span>
              <input
                type="text"
                className="input"
                placeholder="e.g., Google"
                value={newForm.companyName}
                onChange={(e) =>
                  setNewForm({ ...newForm, companyName: e.target.value })
                }
                required
              />
            </label>

            <label className="field">
              <span>Job Role *</span>
              <input
                type="text"
                className="input"
                placeholder="e.g., SDE Intern"
                value={newForm.jobRole}
                onChange={(e) =>
                  setNewForm({ ...newForm, jobRole: e.target.value })
                }
                required
              />
            </label>

            <label className="field">
              <span>Deadline to Apply</span>
              <input
                type="date"
                className="input"
                value={newForm.deadline}
                onChange={(e) =>
                  setNewForm({ ...newForm, deadline: e.target.value })
                }
              />
            </label>

            <div className="field">
              <span>Status</span>
              <StatusSelector
                value={newForm.status}
                onChange={(status) => setNewForm({ ...newForm, status })}
              />
            </div>

            <label className="field">
              <span>Job Description (PDF / DOCX)</span>
              <input
                type="file"
                className="input"
                accept=".pdf,.doc,.docx"
                onChange={(e) =>
                  setNewForm({ ...newForm, file: e.target.files?.[0] || null })
                }
              />
            </label>

            <label className="field field-full">
              <span>Notes</span>
              <textarea
                className="input"
                rows={2}
                placeholder="Referral details, tech stack, interview tips..."
                value={newForm.notes}
                onChange={(e) =>
                  setNewForm({ ...newForm, notes: e.target.value })
                }
              />
            </label>
          </div>

          <div className="form-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                setShowAddForm(false);
                setNewForm(EMPTY_FORM);
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting}
            >
              {submitting ? "Saving..." : "Save Job"}
            </button>
          </div>
        </form>
      )}

      {/* Applications Table */}
      <div className="table-wrapper card">
        {loading ? (
          <p className="empty-state">Loading applications...</p>
        ) : filteredApplications.length === 0 ? (
          <p className="empty-state">
            No applications found. Click <strong>+ Add Job</strong> to add one.
          </p>
        ) : (
          <table className="tracker-table">
            <thead>
              <tr>
                <th className="col-check">
                  <input
                    type="checkbox"
                    aria-label="Select all"
                    checked={
                      filteredApplications.length > 0 &&
                      filteredApplications.every((app) =>
                        selectedIds.includes(app._id)
                      )
                    }
                    onChange={toggleSelectAll}
                  />
                </th>
                <th>Company Name</th>
                <th>Job Role</th>
                <th>Job Description</th>
                <th>Deadline</th>
                <th>Status</th>
                <th>Notes</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredApplications.map((app) => {
                const isEditing = editingId === app._id;
                const isSaving = savingId === app._id;

                return (
                  <tr key={app._id} className={isEditing ? "row-editing" : ""}>
                    <td className="col-check">
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(app._id)}
                        onChange={() => toggleSelect(app._id)}
                        disabled={isEditing}
                      />
                    </td>

                    <td>
                      {isEditing ? (
                        <input
                          type="text"
                          className="input"
                          value={editForm.companyName}
                          onChange={(e) =>
                            setEditForm({
                              ...editForm,
                              companyName: e.target.value,
                            })
                          }
                        />
                      ) : (
                        <strong>{app.companyName}</strong>
                      )}
                    </td>

                    <td>
                      {isEditing ? (
                        <input
                          type="text"
                          className="input"
                          value={editForm.jobRole}
                          onChange={(e) =>
                            setEditForm({
                              ...editForm,
                              jobRole: e.target.value,
                            })
                          }
                        />
                      ) : (
                        app.jobRole
                      )}
                    </td>

                    <td>
                      {isEditing ? (
                        <div className="file-edit">
                          <input
                            type="file"
                            className="input"
                            accept=".pdf,.doc,.docx"
                            onChange={(e) =>
                              setEditForm({
                                ...editForm,
                                file: e.target.files?.[0] || null,
                              })
                            }
                          />
                          {app.jobDescriptionFile?.originalName && (
                            <small className="muted">
                              Current: {app.jobDescriptionFile.originalName}
                            </small>
                          )}
                        </div>
                      ) : app.jobDescriptionFile?.fileUrl ? (
                        <a
                          href={app.jobDescriptionFile.fileUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="file-link"
                        >
                          {app.jobDescriptionFile.originalName || "View File"}
                        </a>
                      ) : (
                        <span className="muted">—</span>
                      )}
                    </td>

                    <td>
                      {isEditing ? (
                        <input
                          type="date"
                          className="input"
                          value={editForm.deadline}
                          onChange={(e) =>
                            setEditForm({
                              ...editForm,
                              deadline: e.target.value,
                            })
                          }
                        />
                      ) : (
                        formatDateForDisplay(app.deadline)
                      )}
                    </td>

                    <td>
                      {isEditing ? (
                        <StatusSelector
                          value={editForm.status}
                          onChange={(status) =>
                            setEditForm({ ...editForm, status })
                          }
                          disabled={isSaving}
                        />
                      ) : (
                        <span className={getStatusBadgeClass(app.status)}>
                          {app.status}
                        </span>
                      )}
                    </td>

                    <td className="col-notes">
                      {isEditing ? (
                        <textarea
                          className="input"
                          rows={2}
                          value={editForm.notes}
                          onChange={(e) =>
                            setEditForm({ ...editForm, notes: e.target.value })
                          }
                        />
                      ) : (
                        <span className="notes-text">
                          {app.notes || <span className="muted">—</span>}
                        </span>
                      )}
                    </td>

                    <td className="col-actions">
                      {isEditing ? (
                        <div className="action-buttons">
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            disabled={isSaving}
                            onClick={() => handleSaveEdit(app._id)}
                          >
                            {isSaving ? "Saving..." : "Save"}
                          </button>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            disabled={isSaving}
                            onClick={cancelEdit}
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <div className="action-buttons">
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => startEdit(app)}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            className="btn btn-danger btn-sm"
                            onClick={() => handleDeleteSingle(app._id)}
                          >
                            Delete
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
