import { motion } from "framer-motion";
import { Bot, BrainCircuit, Smartphone, LineChart, Cpu, Lightbulb } from "lucide-react";

const services = [
  {
    icon: BrainCircuit,
    title: "Consultoria Estratégica em IA",
    description: "Análise personalizada do seu negócio para identificar oportunidades de automação e otimização com inteligência artificial.",
  },
  {
    icon: Bot,
    title: "Assistentes Virtuais",
    description: "Chatbots e assistentes inteligentes que atendem seus clientes 24/7 com respostas precisas e naturais.",
  },
  {
    icon: Cpu,
    title: "Agentes de IA",
    description: "Agentes autônomos que executam tarefas complexas, desde análise de dados até automação de processos empresariais.",
  },
  {
    icon: Smartphone,
    title: "Aplicativos com IA",
    description: "Desenvolvimento de aplicações web e mobile integradas com modelos de IA de última geração.",
  },
  {
    icon: LineChart,
    title: "Análise de Dados",
    description: "Transforme seus dados em insights acionáveis com dashboards inteligentes e relatórios automatizados.",
  },
  {
    icon: Lightbulb,
    title: "Inovação & Treinamento",
    description: "Capacitação da sua equipe e implementação de cultura de inovação com ferramentas de IA.",
  },
];

const cardVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.1, duration: 0.5 },
  }),
};

const ServicesSection = () => {
  return (
    <section id="servicos" className="py-24 relative">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <span className="font-body text-sm text-primary tracking-widest uppercase">O que fazemos</span>
          <h2 className="font-display text-3xl md:text-5xl font-bold mt-3 mb-4 text-foreground">
            Nossos <span className="text-gradient">Serviços</span>
          </h2>
          <p className="font-body text-muted-foreground max-w-xl mx-auto">
            Soluções completas para integrar inteligência artificial ao DNA da sua empresa.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.map((service, i) => (
            <motion.div
              key={service.title}
              custom={i}
              variants={cardVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              whileHover={{ y: -8, transition: { duration: 0.3 } }}
              className="glass-card rounded-xl p-8 group cursor-pointer hover:border-primary/30 transition-all duration-300"
            >
              <div className="w-14 h-14 rounded-lg bg-gradient-primary flex items-center justify-center mb-6 group-hover:shadow-[var(--shadow-glow)] transition-shadow duration-300">
                <service.icon size={28} className="text-primary-foreground" />
              </div>
              <h3 className="font-display text-lg font-semibold text-foreground mb-3">{service.title}</h3>
              <p className="font-body text-sm text-muted-foreground leading-relaxed">{service.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ServicesSection;
