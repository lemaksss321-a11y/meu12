import { motion } from "framer-motion";
import { Star, Quote } from "lucide-react";

const testimonials = [
  {
    name: "Carlos Eduardo Silva",
    role: "CEO, TechNova Solutions",
    text: "A LmAxion transformou completamente nossa operação. O chatbot que implementaram reduziu nosso tempo de atendimento em 70% e aumentou a satisfação dos clientes.",
    rating: 5,
  },
  {
    name: "Ana Beatriz Ferreira",
    role: "Diretora de Operações, Grupo Vitória",
    text: "A consultoria estratégica em IA nos abriu os olhos para oportunidades que nem sabíamos que existiam. Resultados reais em menos de 3 meses.",
    rating: 5,
  },
  {
    name: "Roberto Mendes",
    role: "Fundador, LogiSmart",
    text: "Os agentes de IA desenvolvidos pela equipe automatizaram processos que antes demandavam horas. Profissionalismo e inovação em cada entrega.",
    rating: 5,
  },
];

const TestimonialsSection = () => {
  return (
    <section id="depoimentos" className="py-24 relative">
      <div className="absolute inset-0 bg-gradient-to-b from-background via-muted/10 to-background" />
      <div className="container mx-auto px-4 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <span className="font-body text-sm text-primary tracking-widest uppercase">
            Depoimentos
          </span>
          <h2 className="font-display text-3xl md:text-5xl font-bold mt-3 mb-4 text-foreground">
            O que nossos <span className="text-gradient">clientes</span> dizem
          </h2>
          <p className="font-body text-muted-foreground max-w-xl mx-auto">
            Resultados reais de empresas que confiaram na LmAxion para sua transformação digital.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.map((t, i) => (
            <motion.div
              key={t.name}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.15 }}
              className="glass-card rounded-xl p-8 flex flex-col justify-between hover:border-primary/30 transition-colors duration-300"
            >
              <div>
                <Quote size={32} className="text-primary/30 mb-4" />
                <p className="font-body text-sm text-muted-foreground leading-relaxed mb-6">
                  "{t.text}"
                </p>
              </div>
              <div>
                <div className="flex gap-0.5 mb-3">
                  {Array.from({ length: t.rating }).map((_, idx) => (
                    <Star
                      key={idx}
                      size={14}
                      className="fill-primary text-primary"
                    />
                  ))}
                </div>
                <p className="font-display text-sm font-semibold text-foreground">
                  {t.name}
                </p>
                <p className="font-body text-xs text-muted-foreground">
                  {t.role}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection;
