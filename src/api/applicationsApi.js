const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api/applications";

function buildFormData(payload) {
  const formData = new FormData();
  formData.append("companyName", payload.companyName.trim());
  formData.append("jobRole", payload.jobRole.trim());
  formData.append("deadline", payload.deadline || "");
  formData.append("status", (payload.status || "Applied").trim());
  formData.append("notes", payload.notes || "");

  if (payload.file) {
    formData.append("jobDescriptionFile", payload.file);
  }
  return formData;
}

async function handleResponse(res) {
  const text = await res.text();
  let data = {};
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    data = {};
  }
  if (!res.ok) {
    throw new Error(
      data.error || data.message || `Request failed (${res.status})`
    );
  }
  return data;
}

export async function fetchApplications() {
  const res = await fetch(API_BASE_URL);
  return handleResponse(res);
}

export async function createApplication(payload) {
  const res = await fetch(API_BASE_URL, {
    method: "POST",
    body: buildFormData(payload),
  });
  return handleResponse(res);
}

export async function updateApplication(id, payload) {
  const res = await fetch(`${API_BASE_URL}/${id}`, {
    method: "PUT",
    body: buildFormData(payload),
  });
  return handleResponse(res);
}

export async function deleteApplication(id) {
  const res = await fetch(`${API_BASE_URL}/${id}`, {
    method: "DELETE",
  });
  return handleResponse(res);
}
