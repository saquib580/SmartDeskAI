import api from "./api";

const userService = {
  getUsers: async () => {
    const response = await api.get("/api/users");
    return response.data.users;
  },

  getRoles: async () => {
    const response = await api.get("/api/users/roles");
    return response.data.roles;
  },

  createUser: async (userData) => {
    const response = await api.post("/api/users", userData);
    return response.data;
  },

  updateRole: async (userId, role) => {
    const response = await api.put(
      `/api/users/${userId}/role`,
      { role }
    );

    return response.data;
  },

  updateStatus: async (userId, isActive) => {
    const response = await api.patch(
      `/api/users/${userId}/status`,
      { is_active: isActive }
    );

    return response.data;
  },
};

export default userService;