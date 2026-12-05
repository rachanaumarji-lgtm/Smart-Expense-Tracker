import axios from "axios";

let accessToken: string | null = null;

export function setAccessToken(
  token: string | null
) {
  accessToken = token;
}

const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_URL ||
    "http://localhost:5000/api",

  timeout: 20000,

  headers: {
    "Content-Type": "application/json"
  }
});

api.interceptors.request.use(config => {
  if (accessToken) {
    config.headers.Authorization =
      `Bearer ${accessToken}`;
  }

  return config;
});

api.interceptors.response.use(
  response => response,

  error => {
    const requestToken =
      error.config?.headers?.Authorization;

    if (
      error.response?.status === 401 &&
      accessToken &&
      requestToken === `Bearer ${accessToken}`
    ) {
      setAccessToken(null);

      window.dispatchEvent(
        new Event("auth:expired")
      );
    }

    return Promise.reject(error);
  }
);

export function getErrorMessage(
  error: unknown
): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data;

    if (
      Array.isArray(data?.errors) &&
      data.errors.length > 0
    ) {
      return data.errors
        .map(
          (item: {
            field?: string;
            message: string;
          }) =>
            item.field
              ? `${item.field}: ${item.message}`
              : item.message
        )
        .join("; ");
    }

    return (
      data?.message ||
      error.message ||
      "Something went wrong"
    );
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "Something went wrong";
}

export default api;