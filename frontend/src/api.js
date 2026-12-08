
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

export async function generateReferenceSolution(problem) {
  const response = await fetch(`${API_BASE_URL}/generate-solution`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      problem: problem
    })
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || "Reference solution generation failed");
  }

  return data;
}

export async function generateTestCases(problem) {
  const response = await fetch(`${API_BASE_URL}/generate-test-cases`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      problem: problem
    })
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || "Test case generation failed");
  }

  return data;
}
export async function validateTests() {
  try {
    const response = await fetch(`${API_BASE_URL}/validate-tests`, {
      method: "POST"
    });

    if (!response.ok) {
      throw new Error("Test validation failed");
    }

    return await response.json();

  } catch (error) {
    console.error("Validation API Error:", error);
    return {
      success: false,
      message: error.message
    };
  }
}
