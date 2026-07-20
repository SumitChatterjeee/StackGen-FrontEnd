import axios from "axios";

const BASE_URL = "http://localhost:8080";

export async function getProjects() {
  const token = localStorage.getItem("token");

  const response = await axios.get(`${BASE_URL}/api/projects`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
}

export async function createProject(name) {
  const token = localStorage.getItem("token");

  const response = await axios.post(
    `${BASE_URL}/api/projects`,
    { name },  // ✅ Fixed: sends { name: "projectName" }
    {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    }
  );

  return response.data;
}
export async function getProjectFiles(projectId) {
  const token = localStorage.getItem("token");

  const response = await axios.get(`${BASE_URL}/api/projects/${projectId}/files`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
}

export async function getFileContent(projectId, filePath) {
  const token = localStorage.getItem("token");

  const response = await axios.get(
    `${BASE_URL}/api/projects/${projectId}/files/${filePath}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
}

export async function deleteProject(id) {
  const token = localStorage.getItem("token");

  const response = await axios.delete(`${BASE_URL}/api/projects/${id}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
}

// Rename project - PATCH /api/projects/{projectId}
export async function renameProject(id, name) {
  const token = localStorage.getItem("token");

  const response = await axios.patch(
    `${BASE_URL}/api/projects/${id}`,
    { name },
    {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    }
  );

  return response.data;
}

// Search usernames API - called after every char hit
export async function searchUsernames(query) {
  const token = localStorage.getItem("token");

  const response = await axios.get(`${BASE_URL}/api/search`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    params: { query },
  });

  return response.data;
}

// Get project members - GET /api/projects/{projectId}/members
export async function getProjectMembers(projectId) {
  const token = localStorage.getItem("token");

  const response = await axios.get(
    `${BASE_URL}/api/projects/${projectId}/members`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
}

// Delete member - DELETE /api/projects/{projectId}/members/{memberId}
export async function deleteMember(projectId, memberId) {
  const token = localStorage.getItem("token");

  const response = await axios.delete(
    `${BASE_URL}/api/projects/${projectId}/members/${memberId}`,
    {
      headers: {
        Authorization: `${token}`,
      },
    }
  );

  return response.data;
}

// Update member role - PATCH /api/projects/{projectId}/members/{memberId}
export async function updateMemberRole(projectId, memberId, role) {
  const token = localStorage.getItem("token");

  const response = await axios.patch(
    `${BASE_URL}/api/projects/${projectId}/members/${memberId}`,
    { role },
    {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    }
  );

  return response.data;
}

// Invite member API - POST /api/projects/{projectId}/members
export async function inviteMember(projectId, username, role) {
  const token = localStorage.getItem("token");

  const response = await axios.post(
    `${BASE_URL}/api/projects/${projectId}/members`,
    { username, role },
    {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    }
  );

  return response.data;
}