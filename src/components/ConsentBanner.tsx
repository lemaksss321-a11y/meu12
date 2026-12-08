import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Cookie } from "lucide-react";
import {
  resolveConsentState,
  saveConsentRecord,
  getConsentRecord,
  onConsentChange,
  type ConsentRecord,
} from "@/lib/adsConsent";

const ConsentBanner = () => {
  const [visible, setVisible] = useState(false);
  const [region, setRegion] = useState("XX");
  const [record, setRecord] = useState<ConsentRecord | null>(null);

  useEffect(() => {
    let mounted = true;
    resolveConsentState().then(({ showBanner, region }) => {
      if (!mounted) return;
      setRegion(region);
      setRecord(getConsentRecord());
      setVisible(showBanner);
    });
    const unsubscribe = onConsentChange((r) => setRecord(r));
    return () => {
      mounted = false;
      unsubscribe();
    };
  }, []);

  const decide = (choice: "accepted" | "refused") => {
    saveConsentRecord(choice, region);
    setVisible(false);
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ y: 120, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 120, opacity: 0 }}
          transition={{ duration: 0.4 }}
          className="fixed bottom-4 left-4 right-4 md:left-auto md:right-6 md:max-w-md z-[60]"
          role="dialog"
          aria-label="Consentimento de cookies de medição"
        >
          <div className="glass-card rounded-xl border border-border/50 p-5 shadow-2xl">
            <div className="flex items-start gap-3 mb-4">
              <div className="w-9 h-9 rounded-lg bg-gradient-primary flex items-center justify-center shrink-0">
                <Cookie size={18} className="text-primary-foreground" />
              </div>
              <p className="font-body text-sm text-muted-foreground leading-relaxed">
                Utilizamos cookies de medição do Google Ads para entender a eficácia dos nossos
                anúncios (cliques que iniciam conversas no WhatsApp). Você pode aceitar ou recusar
                — e mudar sua escolha depois no link "Privacidade" do rodapé.{" "}
                <a href="/privacidade" className="text-primary hover:underline">
                  Saiba mais
                </a>
              </p>
            </div>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => decide("refused")}
                className="flex-1 font-body text-sm font-medium text-foreground border border-border hover:border-primary/50 px-4 py-2.5 rounded-lg transition-colors"
              >
                Recusar
              </button>
              <button
                type="button"
                onClick={() => decide("accepted")}
                className="flex-1 bg-gradient-primary text-primary-foreground font-body text-sm font-semibold px-4 py-2.5 rounded-lg hover:opacity-90 transition-opacity"
              >
                Aceitar
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ConsentBanner;
