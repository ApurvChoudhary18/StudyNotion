// services/apiConnector.js
import axios from "axios";



// ---- Read base URL from env (CRA/Vite/Next supported) ----
const BASE_URL =
  process.env.REACT_APP_BASE_URL ||          // CRA
  import.meta?.env?.VITE_API_BASE_URL ||     // Vite
  process?.env?.NEXT_PUBLIC_API_BASE_URL ||  // Next.js
  ""; // fallback: absolute URLs only



export const axiosInstance = axios.create({
  baseURL: BASE_URL,           // <<-- important
  timeout: 20000,
  withCredentials: false,      // true only if you use cookies/sessions
});

// Simple request logger to see exactly where it's calling
axiosInstance.interceptors.request.use((config) => {
  // Do not log secrets; just method + full URL:
  const fullUrl = config.baseURL
    ? `${config.baseURL.replace(/\/$/, "")}${config.url.startsWith("/") ? "" : "/"}${config.url}`
    : config.url;
  console.log("[API→]", config.method?.toUpperCase(), fullUrl);
  return config;
});

// Optional: response logger (handy while debugging)
axiosInstance.interceptors.response.use(
  (res) => {
    console.log("[API✓]", res.status, res.config?.url);
    return res;
  },
  (err) => {
    const status = err?.response?.status;
    const url = err?.config?.url;
    console.log("[API✗]", status, url);
    return Promise.reject(err);
  }
);


export const apiConnector = (method, url, bodyData = undefined, headers = {}, params = undefined) => {
  // Ensure JSON content-type for bodies (POST/PUT/PATCH)
  const normalizedMethod = String(method || "GET").toUpperCase();
  const finalHeaders = {
    ...(bodyData ? { "Content-Type": "application/json" } : {}),
    ...headers,
  };

  return axiosInstance({
    method: normalizedMethod,
    url,               // can be relative (uses baseURL) or absolute
    data: bodyData ?? undefined,
    headers: finalHeaders,
    params: params ?? undefined,
  });
};


