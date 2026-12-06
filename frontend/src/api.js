
const API_BASE_URL = "http://127.0.0.1:8000";

export async function checkBackend() {
  try {
    const response = await fetch(`${API_BASE_URL}/health`);

    if (!response.ok) {
      throw new Error("Backend connection failed");
    }

    return await response.json();

  } catch (error) {
    console.error("API Error:", error);
    return {
      status: "disconnected"
    };
  }
}

export async function scanRepository(folderPath) {
  const response = await fetch(`${API_BASE_URL}/scan`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      folder_path: folderPath
    })
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || "Repository scanning failed");
  }

  return data;
}

export async function generateProblemTasks(folderPath) {
  const response = await fetch(`${API_BASE_URL}/generate-problem-tasks`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      folder_path: folderPath
    })
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || "Task generation failed");
  }

  return data;
}
