import { useState, type FormEvent } from 'react';
import { ArrowUp, Check, ExternalLink, Instagram, Mail, MapPin, Phone, Send } from 'lucide-react';
import type { BrokerConfig } from '../types';
import { getBrokerWhatsAppUrl } from '../lib/format';
import { submitSiteLead } from '../lib/api';
import { fireGoogleLeadConversion } from '../lib/tracking';
import { BrandLogoMark } from './BrandLogo';

interface AboutAndFooterProps {
  config: BrokerConfig;
  onOpenAdmin: () => void;
}

export function AboutAndFooter({ config, onOpenAdmin }: AboutAndFooterProps) {
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [objective, setObjective] = useState('Compra de imóvel de alto padrão');
  const [region, setRegion] = useState('Real Park');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedOk, setSubmittedOk] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const bioLines = config.biografia
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  const handleLeadSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    setSubmittedOk(false);

    if (!clientName.trim() || (!clientPhone.trim() && !clientEmail.trim())) {
      setSubmitError('Informe seu nome e pelo menos telefone ou e-mail.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await submitSiteLead({
        nome: clientName.trim(),
        telefone: clientPhone.trim(),
        email: clientEmail.trim(),
        interesse: objective,
        bairro: region,
        mensagem: notes.trim(),
      });
      if (!res.ok) {
        setSubmitError(res.error || 'Não foi possível enviar.');
        return;
      }

      fireGoogleLeadConversion(config, objective);
      setSubmittedOk(true);
      setClientName('');
      setClientPhone('');
      setClientEmail('');
      setNotes('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <section
        id="sobre"
        className="py-24 sm:py-36 lg:py-44 px-5 sm:px-8 lg:px-12 bg-[#FAF7F1] border-t border-[#EFE7DA]"
      >
        <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          <div className="lg:col-span-5">
            {config.fotoCorretorUrl ? (
              <div className="relative w-full bg-[#FFFDF9] border border-[#EFE7DA] overflow-hidden rounded-2xl">
                <img
                  src={config.fotoCorretorUrl}
                  alt={config.nome}
                  referrerPolicy="no-referrer"
                  className="w-full h-auto block object-cover object-top"
                />
                <div className="absolute inset-0 film-grain opacity-30 pointer-events-none" />
              </div>
            ) : (
              <div className="relative w-full bg-[#FFFDF9] border border-[#EFE7DA] rounded-2xl p-8 sm:p-12 flex flex-col items-center justify-center text-center space-y-8 shadow-[0_12px_36px_rgba(20,22,26,0.04)]">
                <BrandLogoMark size={200} className="w-44 sm:w-52 h-auto" />
                <div className="w-full pt-6 border-t border-[#EFE7DA] grid grid-cols-3 gap-4">
                  <div>
                    <p className="font-serif-editorial text-2xl sm:text-3xl text-[#14161A] tabular-nums">570</p>
                    <p className="text-[11px] uppercase tracking-[0.14em] text-[#8A8378] mt-1">posts</p>
                  </div>
                  <div>
                    <p className="font-serif-editorial text-2xl sm:text-3xl text-[#B08D4C] tabular-nums">9.124</p>
                    <p className="text-[11px] uppercase tracking-[0.14em] text-[#8A8378] mt-1">seguidores</p>
                  </div>
                  <div>
                    <p className="font-serif-editorial text-2xl sm:text-3xl text-[#14161A] tabular-nums">5.241</p>
                    <p className="text-[11px] uppercase tracking-[0.14em] text-[#8A8378] mt-1">seguindo</p>
                  </div>
                </div>
                {config.endereco && (
                  <p className="inline-flex items-start gap-2 text-xs text-[#8A8378] leading-relaxed max-w-xs">
                    <MapPin className="w-3.5 h-3.5 text-[#B08D4C] shrink-0 mt-0.5" />
                    <span>{config.endereco}</span>
                  </p>
                )}
              </div>
            )}
          </div>

          <div className="lg:col-span-7 space-y-8">
            <div>
              <p className="label-editorial text-[#B08D4C]">Imobiliária</p>
              <h2 className="mt-3 font-serif-editorial text-4xl sm:text-6xl text-[#14161A] leading-[0.98]">
                {config.nomeExibicao || config.nome}
              </h2>
            </div>

            <div className="py-6 border-y border-[#EFE7DA] space-y-2.5">
              {bioLines.map((line, i) => (
                <p
                  key={i}
                  className={
                    i === 0
                      ? 'font-serif-editorial text-2xl sm:text-3xl text-[#14161A]'
                      : 'text-sm sm:text-base text-[#8A8378]'
                  }
                >
                  {line}
                </p>
              ))}
              {config.linkBio && (
                <a
                  href={config.linkBio}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 pt-2 text-sm font-medium text-[#B08D4C] hover:text-[#14161A] transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  {config.linkBio.replace(/^https?:\/\//, '')}
                </a>
              )}
            </div>

            {config.categoriasDestaque.length > 0 && (
              <div>
                <p className="label-editorial text-[#8A8378] mb-3">Condomínios &amp; Destaques</p>
                <p className="text-sm sm:text-base text-[#14161A] leading-relaxed">
                  {config.categoriasDestaque.join(' · ')}
                </p>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <a
                href={getBrokerWhatsAppUrl(
                  config,
                  `Olá ${config.nome}, gostaria de conversar sobre imóveis em ${config.cidadeAtuacao}.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 px-8 py-3.5 bg-[#14161A] text-[#FAF7F1] text-xs uppercase tracking-[0.18em] hover:bg-[#B08D4C] transition-colors rounded-full"
              >
                <Phone className="w-3.5 h-3.5" />
                WhatsApp {config.telefone}
              </a>
              <a
                href={config.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 px-8 py-3.5 border border-[#EFE7DA] bg-[#FFFDF9] text-xs uppercase tracking-[0.18em] text-[#14161A] hover:border-[#B08D4C] transition-colors rounded-full"
              >
                <Instagram className="w-3.5 h-3.5 text-[#B08D4C]" />
                {config.instagram}
              </a>
              {config.email && (
                <a
                  href={`mailto:${config.email}`}
                  className="inline-flex items-center gap-2.5 px-6 py-3.5 border border-[#EFE7DA] bg-[#FFFDF9] text-xs uppercase tracking-[0.16em] text-[#14161A] hover:border-[#B08D4C] transition-colors rounded-full"
                >
                  <Mail className="w-3.5 h-3.5 text-[#B08D4C]" />
                  {config.email}
                </a>
              )}
            </div>
          </div>
        </div>
      </section>

      <section
        id="visita"
        className="py-24 sm:py-36 px-5 sm:px-8 lg:px-12 bg-[#FFFDF9] border-t border-[#EFE7DA]"
      >
        <div className="max-w-[1440px] mx-auto space-y-16">
          <div className="max-w-2xl">
            <p className="label-editorial text-[#B08D4C]">Atendimento Personalizado</p>
            <h2 className="mt-3 font-serif-editorial text-4xl sm:text-6xl text-[#14161A] leading-none">
              Visita <span className="italic text-[#B08D4C]">privada</span> em três passos
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 lg:gap-12 border-t border-[#EFE7DA] pt-10">
            {[
              {
                num: '01',
                title: 'Escolha o imóvel',
                desc: 'Explore o portfólio publicado ou solicite apresentações reservadas alinhadas ao seu perfil.',
              },
              {
                num: '02',
                title: 'Fale com a equipe Trena',
                desc: `Contato direto pelo WhatsApp ${config.telefone}${config.telefoneComercial ? ` ou fixo ${config.telefoneComercial}` : ''}, ou pelo formulário abaixo.`,
              },
              {
                num: '03',
                title: 'Visita agendada com discrição',
                desc: 'Apresentação presencial acompanhada com total reserva e atenção aos detalhes do imóvel.',
              },
            ].map((step) => (
              <div key={step.num} className="space-y-4">
                <span className="font-serif-editorial text-5xl sm:text-6xl text-[#B08D4C] block tabular-nums">
                  {step.num}
                </span>
                <h3 className="font-serif-editorial text-2xl sm:text-3xl text-[#14161A]">
                  {step.title}
                </h3>
                <p className="text-sm sm:text-base text-[#8A8378] leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>

          {/* Real Site Lead Capture Form (persists to /api/leads with Google attribution) */}
          <form
            onSubmit={handleLeadSubmit}
            className="bg-[#FAF7F1] border border-[#EFE7DA] rounded-2xl p-6 sm:p-10 grid grid-cols-1 md:grid-cols-12 gap-5 items-end"
          >
            <div className="md:col-span-12 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="label-editorial text-[#B08D4C]">Atendimento Direto</p>
                <h3 className="mt-2 font-serif-editorial text-3xl sm:text-4xl text-[#14161A]">
                  Solicite uma visita privada ou consultoria
                </h3>
              </div>
            </div>

            {submitError && (
              <div className="md:col-span-12 p-4 border border-[#B08D4C] bg-[#FFFDF9] rounded-xl text-sm text-[#14161A]">
                {submitError}
              </div>
            )}

            {submittedOk && (
              <div className="md:col-span-12 p-4 border border-[#B08D4C] bg-[#FFFDF9] rounded-xl text-sm text-[#14161A] flex items-center gap-2.5">
                <Check className="w-4 h-4 text-[#B08D4C] shrink-0" />
                Solicitação registrada com sucesso. {config.nome} entrará em contato em breve.
              </div>
            )}

            <div className="md:col-span-4">
              <label className="block text-xs uppercase tracking-[0.14em] text-[#8A8378] mb-1.5">
                Seu nome *
              </label>
              <input
                type="text"
                required
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="Nome completo"
                className="w-full px-4 py-3 bg-[#FFFDF9] border border-[#EFE7DA] focus:border-[#B08D4C] outline-none text-sm text-[#14161A] rounded-xl"
              />
            </div>

            <div className="md:col-span-4">
              <label className="block text-xs uppercase tracking-[0.14em] text-[#8A8378] mb-1.5">
                Telefone / WhatsApp *
              </label>
              <input
                type="tel"
                value={clientPhone}
                onChange={(e) => setClientPhone(e.target.value)}
                placeholder="(11) 99999-9999"
                className="w-full px-4 py-3 bg-[#FFFDF9] border border-[#EFE7DA] focus:border-[#B08D4C] outline-none text-sm text-[#14161A] rounded-xl"
              />
            </div>

            <div className="md:col-span-4">
              <label className="block text-xs uppercase tracking-[0.14em] text-[#8A8378] mb-1.5">
                E-mail
              </label>
              <input
                type="email"
                value={clientEmail}
                onChange={(e) => setClientEmail(e.target.value)}
                placeholder="seu@email.com"
                className="w-full px-4 py-3 bg-[#FFFDF9] border border-[#EFE7DA] focus:border-[#B08D4C] outline-none text-sm text-[#14161A] rounded-xl"
              />
            </div>

            <div className="md:col-span-4">
              <label className="block text-xs uppercase tracking-[0.14em] text-[#8A8378] mb-1.5">
                Finalidade
              </label>
              <select
                value={objective}
                onChange={(e) => setObjective(e.target.value)}
                className="w-full px-4 py-3 bg-[#FFFDF9] border border-[#EFE7DA] focus:border-[#B08D4C] outline-none text-sm text-[#14161A] rounded-xl"
              >
                <option value="Compra de imóvel de alto padrão">Compra de alto padrão</option>
                <option value="Casa em condomínio fechado">Casa em condomínio</option>
                <option value="Locação com garantia">Locação com garantia</option>
                <option value="Vender ou anunciar imóvel">Vender / anunciar imóvel</option>
              </select>
            </div>

            <div className="md:col-span-4">
              <label className="block text-xs uppercase tracking-[0.14em] text-[#8A8378] mb-1.5">
                Condomínio / Região preferida
              </label>
              <select
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                className="w-full px-4 py-3 bg-[#FFFDF9] border border-[#EFE7DA] focus:border-[#B08D4C] outline-none text-sm text-[#14161A] rounded-xl"
              >
                <option value="Real Park">Real Park</option>
                <option value="Bella Cittá">Bella Cittá</option>
                <option value="M. Essence">M. Essence</option>
                <option value="Veredas">Veredas</option>
                <option value="Monterey V.">Monterey V.</option>
                <option value="Cesar de Souza">Cesar de Souza</option>
                <option value="Aruã">Aruã</option>
                <option value="Outra região em Mogi das Cruzes">Outra região</option>
              </select>
            </div>

            <div className="md:col-span-4">
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 px-6 bg-[#14161A] text-[#FAF7F1] text-xs uppercase tracking-[0.18em] hover:bg-[#B08D4C] transition-colors disabled:opacity-50 rounded-full inline-flex items-center justify-center gap-2"
              >
                <Send className="w-3.5 h-3.5" />
                {submitting ? 'Enviando...' : 'Enviar solicitação'}
              </button>
            </div>

            <div className="md:col-span-12">
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Preferência de metragem, número de suítes ou melhor horário para contato..."
                className="w-full px-4 py-3 bg-[#FFFDF9] border border-[#EFE7DA] focus:border-[#B08D4C] outline-none text-sm text-[#14161A] rounded-xl"
              />
            </div>
          </form>
        </div>
      </section>

      <section className="py-24 sm:py-36 px-5 sm:px-8 lg:px-12 bg-gradient-to-b from-[#FAF7F1] to-[#EFE7DA]/70 border-t border-[#EFE7DA] text-center">
        <div className="max-w-3xl mx-auto">
          <p className="label-editorial text-[#B08D4C]">Atendimento Direto · {config.cidadeAtuacao}</p>
          <h2 className="mt-4 font-serif-editorial text-4xl sm:text-6xl lg:text-7xl text-[#14161A] leading-[0.98] [text-wrap:balance]">
            Agende uma visita com a <span className="italic text-[#B08D4C]">{config.nome}</span>
          </h2>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <a
              href={getBrokerWhatsAppUrl(
                config,
                `Olá ${config.nome}, gostaria de agendar uma visita privada.`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="px-8 py-4 bg-[#14161A] text-[#FAF7F1] text-xs uppercase tracking-[0.18em] hover:bg-[#B08D4C] transition-colors rounded-full"
            >
              WhatsApp {config.telefone}
            </a>
            <a
              href={config.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-8 py-4 border border-[#14161A]/25 bg-[#FFFDF9] text-xs uppercase tracking-[0.18em] text-[#14161A] hover:border-[#B08D4C] transition-colors rounded-full"
            >
              {config.instagram}
            </a>
          </div>
        </div>
      </section>

      <footer className="bg-[#FAF7F1] border-t border-[#EFE7DA] py-12 px-5 sm:px-8 lg:px-12">
        <div className="max-w-[1440px] mx-auto flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <BrandLogoMark size={48} className="shrink-0" />
            <div>
              <p className="font-serif-editorial text-2xl text-[#14161A]">{config.nome}</p>
              <p className="mt-0.5 text-xs uppercase tracking-[0.16em] text-[#8A8378]">
                {config.creci} · {config.cidadeAtuacao}
              </p>
              {config.endereco && (
                <p className="mt-1 text-[11px] text-[#8A8378]">{config.endereco}</p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 sm:gap-6 text-xs uppercase tracking-[0.16em] text-[#8A8378]">
            <a
              href={getBrokerWhatsAppUrl(
                config,
                `Olá ${config.nome}, vim pelo site e gostaria de atendimento.`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#14161A] transition-colors"
            >
              WhatsApp {config.telefone}
            </a>
            <a
              href={config.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#14161A] transition-colors"
            >
              {config.instagram}
            </a>
            {config.linkBio && (
              <a
                href={config.linkBio}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#14161A] transition-colors"
              >
                Linktree
              </a>
            )}
            <button
              type="button"
              onClick={onOpenAdmin}
              className="px-4 py-2 rounded-full border border-[#EFE7DA] bg-[#FFFDF9] hover:border-[#B08D4C] hover:text-[#14161A] transition-colors"
            >
              Admin
            </button>
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              aria-label="Voltar ao topo"
              className="p-2.5 rounded-full border border-[#EFE7DA] bg-[#FFFDF9] hover:border-[#B08D4C] hover:text-[#14161A] transition-colors"
            >
              <ArrowUp className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </footer>
    </>
  );
}
