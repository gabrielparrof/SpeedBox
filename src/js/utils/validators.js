import { normalizeDocument } from "./formatters.js";

export function isEmpty(value) {
  return !value || !String(value).trim();
}

export function validateTrackingSearch(type, value) {
  if (isEmpty(value)) {
    return "Informe um valor para busca.";
  }
  if (type === "document") {
    const digits = normalizeDocument(value);
    if (digits.length < 11) {
      return "Informe um CPF ou CNPJ válido.";
    }
  }
  return null;
}
