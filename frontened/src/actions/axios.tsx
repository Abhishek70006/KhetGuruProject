import axios, { AxiosRequestConfig, AxiosResponse, AxiosError } from "axios";
const axiosInstance = axios.create({
  baseURL: "http://localhost:5000/api", // API base URL
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 15000, // ⏳ 15 sec timeout to avoid hanging requests
});

// ✅ Request Interceptor (attach token)
axiosInstance.interceptors.request.use(
  (config: AxiosRequestConfig) => {
    const token = localStorage.getItem("token"); // or sessionStorage
    if (token) {
      config.headers = {
        ...config.headers,
        Authorization: `Bearer ${token}`,
      };
    }
    return config;
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  }
);

axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const status = error.response?.status;
    const requestUrl = error.config?.url || "";
    console.log(requestUrl);

    if (status === 401) {
      if (requestUrl.includes("UserLogin")) {
        // wrong PIN → handled in frontend catch
        return Promise.reject(error);
      }

      if (requestUrl.includes("admin")) {
        // expired admin token
        localStorage.removeItem("token");
        window.location.href = "/admin/login";
      } else {
        // expired user token
        localStorage.removeItem("token");
        window.location.href = "/";
      }
    }

    return Promise.reject(error);
  }
);

export default axiosInstance;
