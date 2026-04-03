const API_BASE = "http://127.0.0.1:8000";

export async function analyzeContract(file) {
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch(`${API_BASE}/analyze`, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || "Failed to analyze contract");
  }

  return response.json();
}
