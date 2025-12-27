const API_URL = "http://localhost:5000/api/groups";

export const getMyGroups = async () => {
  const token = localStorage.getItem("token");

  const response = await fetch(`${API_URL}/my-groups`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to fetch groups");
  }

  return data;
};
