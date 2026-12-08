import { Link } from "react-router-dom";
import { trackWhatsAppConversion } from "@/lib/adsTracking";
import logoAsset from "@/assets/lm-code-logo.png.asset.json";

const Footer = () => {
  return (
    <footer className="border-t border-border/30 py-8">
      <div className="container mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-4">
        <img src={logoAsset.url} alt="LM CODE Soluções em Software" className="h-20 w-auto" />
        <p className="font-body text-xs text-muted-foreground text-center">
          © {new Date().getFullYear()} LM CODE Soluções em Software. Todos os direitos reservados.
        </p>
        <div className="flex gap-4">
          <a href="https://wa.me/5564992049525" target="_blank" rel="noopener noreferrer" onClick={trackWhatsAppConversion} className="font-body text-xs text-muted-foreground hover:text-primary transition-colors">
            WhatsApp
          </a>
          <a href="mailto:contato@lmaxion.com" className="font-body text-xs text-muted-foreground hover:text-primary transition-colors">
            E-mail
          </a>
          <Link to="/privacidade" className="font-body text-xs text-muted-foreground hover:text-primary transition-colors">
            Privacidade
          </Link>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
