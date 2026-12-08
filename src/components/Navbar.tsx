import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, Shield } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { trackWhatsAppConversion } from "@/lib/adsTracking";
import logoAsset from "@/assets/lm-code-logo.png.asset.json";

const WHATSAPP_LINK = "https://wa.me/5564992049525";

const navItems = [
  { label: "Início", href: "#inicio" },
  { label: "Serviços", href: "#servicos" },
  { label: "Sobre", href: "#sobre" },
  { label: "Portfólio", href: "#portfolio" },
  { label: "Contato", href: "#contato" },
];

const Navbar = () => {
  const [open, setOpen] = useState(false);
  const { isAdmin } = useAuth();

  return (
    <motion.nav
      initial={{ y: -80 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.6 }}
      className="fixed top-0 left-0 right-0 z-50 border-b border-border/30"
      style={{ backgroundColor: "#0f121c" }}
    >
      <div className="container mx-auto flex items-center justify-between py-2 px-4">
        <a href="#inicio" className="flex items-center" aria-label="LM CODE — Início">
          <img src={logoAsset.url} alt="LM CODE Soluções em Software" className="h-24 md:h-32 w-auto" />
        </a>

        {/* Desktop */}
        <div className="hidden md:flex items-center gap-8">
          {navItems.map((item) => (
            <a
              key={item.label}
              href={item.href}
              className="font-body text-sm text-muted-foreground hover:text-primary transition-colors duration-300"
            >
              {item.label}
            </a>
          ))}
          <Link
            to={isAdmin ? "/admin" : "/auth"}
            className="inline-flex items-center gap-1.5 font-body text-sm text-muted-foreground hover:text-primary transition-colors"
            title={isAdmin ? "Painel administrativo" : "Entrar"}
          >
            <Shield size={14} />
            {isAdmin ? "Admin" : "Entrar"}
          </Link>
          <a
            href={WHATSAPP_LINK}
            target="_blank"
            rel="noopener noreferrer"
            onClick={trackWhatsAppConversion}
            className="bg-gradient-primary font-body text-sm font-semibold text-primary-foreground px-5 py-2 rounded-lg hover:opacity-90 transition-opacity"
          >
            Fale Conosco
          </a>
        </div>

        {/* Mobile toggle */}
        <button onClick={() => setOpen(!open)} className="md:hidden text-foreground">
          {open ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden border-t border-border/30"
            style={{ backgroundColor: "#0f121c" }}
          >
            <div className="flex flex-col items-center gap-4 py-6">
              {navItems.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="font-body text-muted-foreground hover:text-primary transition-colors"
                >
                  {item.label}
                </a>
              ))}
              <a
                href={WHATSAPP_LINK}
                target="_blank"
                rel="noopener noreferrer"
                onClick={trackWhatsAppConversion}
                className="bg-gradient-primary font-body text-sm font-semibold text-primary-foreground px-5 py-2 rounded-lg"
              >
                Fale Conosco
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
};

export default Navbar;
