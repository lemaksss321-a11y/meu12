import { motion } from "framer-motion";
import { Phone, Mail, MapPin, MessageCircle } from "lucide-react";
import { trackWhatsAppConversion } from "@/lib/adsTracking";

const WHATSAPP_LINK = "https://wa.me/5564992049525";
const PHONE = "(64) 99204-9525";
const EMAIL = "contato@lmaxion.com";
const ADDRESS = "Rua 1012, Qd 38, Lt 10 — Setor Pedro Ludovico, Goiânia – GO";

const contactInfo = [
  {
    icon: MessageCircle,
    label: "WhatsApp",
    value: PHONE,
    href: WHATSAPP_LINK,
    external: true,
  },
  {
    icon: Phone,
    label: "Telefone",
    value: PHONE,
    href: "tel:+5564992049525",
    external: false,
  },
  {
    icon: Mail,
    label: "E-mail",
    value: EMAIL,
    href: `mailto:${EMAIL}`,
    external: false,
  },
  {
    icon: MapPin,
    label: "Endereço",
    value: ADDRESS,
    href: "https://maps.google.com/?q=Rua+1012+Setor+Pedro+Ludovico+Goiania+GO",
    external: true,
  },
];

const ContactSection = () => {
  return (
    <section id="contato" className="py-24 relative">
      <div className="absolute inset-0 bg-gradient-to-b from-background via-muted/10 to-background" />
      <div className="container mx-auto px-4 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <span className="font-body text-sm text-primary tracking-widest uppercase">Entre em contato</span>
          <h2 className="font-display text-3xl md:text-5xl font-bold mt-3 mb-4 text-foreground">
            Vamos <span className="text-gradient">Conversar?</span>
          </h2>
          <p className="font-body text-muted-foreground max-w-xl mx-auto">
            Estamos prontos para entender seu desafio e criar a solução ideal em IA para sua empresa.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-3xl mx-auto mb-12">
          {contactInfo.map((item, i) => (
            <motion.a
              key={item.label}
              href={item.href}
              target={item.external ? "_blank" : undefined}
              rel={item.external ? "noopener noreferrer" : undefined}
              onClick={item.href === WHATSAPP_LINK ? trackWhatsAppConversion : undefined}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              whileHover={{ y: -4 }}
              className="glass-card rounded-xl p-6 flex items-start gap-4 hover:border-primary/30 transition-all duration-300 cursor-pointer"
            >
              <div className="w-12 h-12 rounded-lg bg-gradient-primary flex items-center justify-center shrink-0">
                <item.icon size={22} className="text-primary-foreground" />
              </div>
              <div>
                <h3 className="font-display text-sm font-semibold text-foreground mb-1">{item.label}</h3>
                <p className="font-body text-sm text-muted-foreground">{item.value}</p>
              </div>
            </motion.a>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="text-center"
        >
          <a
            href={WHATSAPP_LINK}
            target="_blank"
            rel="noopener noreferrer"
            onClick={trackWhatsAppConversion}
            className="inline-flex items-center gap-3 bg-gradient-primary text-primary-foreground font-body font-semibold px-10 py-4 rounded-xl text-lg hover:opacity-90 transition-opacity animate-pulse-glow"
          >
            <MessageCircle size={24} />
            Iniciar Conversa no WhatsApp
          </a>
        </motion.div>
      </div>
    </section>
  );
};

export default ContactSection;
