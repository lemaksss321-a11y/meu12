import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import { saveConsentRecord, getConsentRecord } from "@/lib/adsConsent";
import { useState } from "react";

const PrivacyPolicy = () => {
  const [record, setRecord] = useState(getConsentRecord());

  const changeChoice = (choice: "accepted" | "refused") => {
    const updated = saveConsentRecord(choice, record?.region ?? "XX");
    setRecord(updated);
  };

  return (
    <div className="min-h-screen bg-background py-16">
      <div className="container mx-auto px-4 max-w-3xl">
        <Link
          to="/"
          className="inline-flex items-center gap-2 font-body text-sm text-muted-foreground hover:text-primary transition-colors mb-10"
        >
          <ArrowLeft size={16} />
          Voltar ao site
        </Link>

        <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-8">
          Política de Privacidade
        </h1>

        <div className="space-y-8 font-body text-muted-foreground leading-relaxed">
          <section>
            <h2 className="font-display text-xl font-semibold text-foreground mb-3">
              1. Quem somos
            </h2>
            <p>
              LM CODE Soluções em Software, com sede na Rua 1012, Qd 38, Lt 10 — Setor Pedro
              Ludovico, Goiânia – GO. Contato: contato@lmaxion.com | (64) 99204-9525.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-semibold text-foreground mb-3">
              2. Dados que coletamos
            </h2>
            <p>
              Não coletamos dados pessoais por formulários neste site. Ao clicar em um botão de
              WhatsApp, você é direcionado ao aplicativo do WhatsApp, e a conversa passa a ser
              regida pelos termos dessa plataforma.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-semibold text-foreground mb-3">
              3. Medição de anúncios (Google Ads)
            </h2>
            <p>
              Utilizamos a tag do Google Ads (ID AW-18499092376) para medir a eficácia das nossas
              campanhas. Quando você clica em um botão que abre uma conversa no WhatsApp, registramos
              esse clique como uma <strong className="text-foreground">conversão</strong> junto ao
              Google Ads. Essa medição pode usar cookies e identificadores do navegador, compartilhados
              com o Google, com a finalidade exclusiva de <strong className="text-foreground">medição
              e otimização de anúncios</strong>.
            </p>
            <p className="mt-3">
              Em regiões que exigem consentimento (União Europeia, Reino Unido e Suíça), essa medição
              só é ativada após o seu aceite no banner de cookies. Nas demais regiões, ela permanece
              ativa, respeitando os mecanismos de desativação aplicáveis do seu navegador e do Google
              (por exemplo, as Configurações de Anúncios da sua conta Google).
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-semibold text-foreground mb-3">
              4. Sua escolha de consentimento
            </h2>
            <p>
              Você pode alterar sua escolha a qualquer momento. A decisão é aplicada imediatamente
              a todas as abas abertas do site.
            </p>
            <div className="mt-4 glass-card rounded-xl border border-border/50 p-5">
              <p className="text-sm mb-4">
                Situação atual:{" "}
                <strong className="text-foreground">
                  {record
                    ? record.choice === "accepted"
                      ? "Medição de anúncios aceita"
                      : "Medição de anúncios recusada"
                    : "Nenhuma escolha registrada neste navegador"}
                </strong>
              </p>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => changeChoice("refused")}
                  className="font-body text-sm font-medium text-foreground border border-border hover:border-primary/50 px-4 py-2 rounded-lg transition-colors"
                >
                  Recusar medição
                </button>
                <button
                  type="button"
                  onClick={() => changeChoice("accepted")}
                  className="bg-gradient-primary text-primary-foreground font-body text-sm font-semibold px-4 py-2 rounded-lg hover:opacity-90 transition-opacity"
                >
                  Aceitar medição
                </button>
              </div>
            </div>
          </section>

          <section>
            <h2 className="font-display text-xl font-semibold text-foreground mb-3">
              5. Seus direitos
            </h2>
            <p>
              Nos termos da LGPD (Lei nº 13.709/2018), você pode solicitar acesso, correção ou
              exclusão dos seus dados, além de revogar consentimentos, pelo e-mail
              contato@lmaxion.com ou pelo WhatsApp (64) 99204-9525.
            </p>
          </section>

          <p className="text-xs">Última atualização: outubro de 2026.</p>
        </div>
      </div>
    </div>
  );
};

export default PrivacyPolicy;
