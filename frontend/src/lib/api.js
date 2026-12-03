import { SETTINGS } from "../data/catalog";

export function formatARS(n) {
  return "$" + Number(n || 0).toLocaleString("es-AR", { maximumFractionDigits: 0 });
}

export function waNumberIntl(num) {
  const digits = String(num || "2644538202").replace(/\D/g, "");
  return digits.startsWith("54") ? digits : `54${digits}`;
}

// Ajustes locales (número de WhatsApp, logo, cintillo). Vienen del catálogo local.
export function useSettings() {
  return SETTINGS;
}
