// Conversão do Google Ads: clique em botão/link que abre o WhatsApp da LM CODE.
// Dispara somente no clique — nunca no carregamento de página.

import { isMeasurementAllowed } from "@/lib/adsConsent";

const WHATSAPP_CONVERSION_SEND_TO = "AW-18499092376/FivpCOLNipQdEJj_hvVE";

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

export function trackWhatsAppConversion(): void {
  if (typeof window.gtag !== "function") return;
  // Em regiões de consentimento, só dispara após aceite explícito.
  if (!isMeasurementAllowed()) return;
  window.gtag("event", "conversion", {
    send_to: WHATSAPP_CONVERSION_SEND_TO,
  });
}
