import http from "./http";

export const register = (data) => {
  return http.post("/auth/register", data);
};

export const login = (data) => {
  return http.post("/auth/login", data);
};

export default {
  register,
  login,
};
