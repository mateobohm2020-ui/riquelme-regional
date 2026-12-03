import axios from "axios";
import { useEffect, useState } from "react";

export const API_BASE = `${process.env.REACT_APP_BACKEND_URL}/api`;
export const api = axios.create({ baseURL: API_BASE, withCredentials: true });

export function formatApiErrorDetail(detail) {
  if (detail == null) return "Ocurrió un error. Intenta de nuevo.";
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail))
    return detail
      .map((e) => (e && typeof e.msg === "string" ? e.msg : JSON.stringify(e)))
      .filter(Boolean)
      .join(" ");
  if (detail && typeof detail.msg === "string") return detail.msg;
  return String(detail);
}

export function getApiError(e) {
  return formatApiErrorDetail(e?.response?.data?.detail) || e.message || "Error de conexión";
}

export function formatARS(n) {
  return "$" + Number(n || 0).toLocaleString("es-AR", { maximumFractionDigits: 0 });
}

export function waNumberIntl(num) {
  const digits = String(num || "2644538202").replace(/\D/g, "");
  return digits.startsWith("54") ? digits : `54${digits}`;
}

export function useSettings() {
  const [settings, setSettings] = useState(null);
  useEffect(() => {
    api
      .get("/settings")
      .then(({ data }) => setSettings(data))
      .catch(() => setSettings({ whatsapp_number: "2644538202", logo_url: "", announcement: "" }));
  }, []);
  return settings;
}
