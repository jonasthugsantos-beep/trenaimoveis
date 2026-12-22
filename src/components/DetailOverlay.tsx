import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { Check, ChevronLeft, ChevronRight, MapPin, Phone, Send, Share2, X } from 'lucide-react';
import type { BrokerConfig, DevelopmentItem, PropertyItem } from '../types';
import {
  formatArea,
  formatBRL,
  formatBRLWithCents,
  getBrokerWhatsAppUrl,
  getYouTubeEmbedUrl,
  isReducedMotion,
} from '../lib/format';
import { submitSiteLead } from '../lib/api';
import { fireGoogleLeadConversion } from '../lib/tracking';
import { PhotoWatermark } from './BrandLogo';

type SelectedTarget =
  | { kind: 'imovel'; item: PropertyItem }
  | { kind: 'empreendimento'; item: DevelopmentItem };

interface DetailOverlayProps {
  target: SelectedTarget | null;
  config: BrokerConfig;
  allProperties: PropertyItem[];
  onClose: () => void;
  onSelectSimilar: (property: PropertyItem) => void;
}

export function DetailOverlay({
  target,
  config,
  allProperties,
  onClose,
  onSelectSimilar,
}: DetailOverlayProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const [copied, setCopied] = useState(false);
  const [leadName, setLeadName] = useState('');
  const [leadPhone, setLeadPhone] = useState('');
  const [leadEmail, setLeadEmail] = useState('');
  const [leadSending, setLeadSending] = useState(false);
  const [leadSent, setLeadSent] = useState(false);
  const [leadError, setLeadError] = useState('');

  useEffect(() => {
    if (!target) return;
    setActivePhotoIndex(0);
    setCopied(false);
    setLeadSent(false);
    setLeadError('');

    if (!isReducedMotion() && panelRef.current) {
      gsap.fromTo(
        panelRef.current,
        { opacity: 0, y: 18 },
        { opacity: 1, y: 0, duration: 0.35, ease: 'power3.out' }
      );
    }

    const totalPhotos =
      target.item.fotos.length > 0 ? target.item.fotos.length : target.item.capaUrl ? 1 : 0;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (totalPhotos > 1 && e.key === 'ArrowRight') {
        setActivePhotoIndex((prev) => (prev + 1) % totalPhotos);
      }
      if (totalPhotos > 1 && e.key === 'ArrowLeft') {
        setActivePhotoIndex((prev) => (prev - 1 + totalPhotos) % totalPhotos);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [target, onClose]);

  if (!target) return null;

  const isProp = target.kind === 'imovel';
  const item = target.item;
  const title = isProp ? target.item.titulo : target.item.nome;
  const photos = item.fotos.length > 0 ? item.fotos : item.capaUrl ? [item.capaUrl] : [];
  const activePhoto = photos[activePhotoIndex] || photos[0] || '';
  const hasVideo = Boolean(item.videoUrl);
  const youtubeEmbedUrl = getYouTubeEmbedUrl(item.videoUrl);
  const isYouTubeShort = Boolean(item.videoUrl && item.videoUrl.includes('/shorts/'));

  const similarProperties = isProp
    ? allProperties
        .filter((p) => p.id !== target.item.id)
        .filter((p) => {
          const sameTipo = p.tipo && target.item.tipo && p.tipo.toLowerCase() === target.item.tipo.toLowerCase();
          const sameBairro =
            p.bairro && target.item.bairro && p.bairro.toLowerCase() === target.item.bairro.toLowerCase();
          const similarPrice =
            p.preco && target.item.preco
              ? Math.abs(p.preco - target.item.preco) <= target.item.preco * 0.55
              : false;
          return sameTipo || sameBairro || similarPrice;
        })
        .slice(0, 3)
    : [];

  const handleShare = async () => {
    const shareData = {
      title: `${title} — ${config.nome}`,
      text: `${title} em ${item.bairro || item.cidade}`,
      url: window.location.href,
    };
    if (navigator.share) {
      try {
        await navigator.share(shareData);
        return;
      } catch {
        // Fallback to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Ignore clipboard failure
    }
  };

  const contactSubject = isProp
    ? `Olá ${config.nome}, gostaria de agendar uma visita para o imóvel "${title}"${
        target.item.codigo ? ` (Cód. ${target.item.codigo})` : ''
      }.`
    : `Olá ${config.nome}, gostaria de informações sobre o empreendimento "${title}".`;

  const descriptionParagraphs = item.descricao
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  const hasDiscount =
    isProp &&
    !target.item.sobConsulta &&
    Boolean(target.item.precoOriginal && target.item.preco && target.item.precoOriginal > target.item.preco);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-[70] bg-[#FAF7F1] overflow-y-auto"
    >
      <div ref={panelRef} className="min-h-screen flex flex-col">
        <div className="sticky top-0 z-30 bg-[#FAF7F1]/94 backdrop-blur-md border-b border-[#EFE7DA] px-4 sm:px-8 lg:px-12 h-16 sm:h-20 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="label-editorial text-[#8A8378] truncate">
              {item.bairro || item.cidade} · {isProp ? target.item.tipo : target.item.statusObra}
              {isProp && target.item.codigo ? ` · Cód. ${target.item.codigo}` : ''}
            </p>
            <p className="font-serif-editorial text-lg sm:text-2xl text-[#14161A] truncate">
              {title}
            </p>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 border border-[#EFE7DA] bg-[#FFFDF9] text-xs uppercase tracking-[0.16em] text-[#14161A] hover:border-[#B08D4C] rounded-full"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-[#B08D4C]" /> : <Share2 className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{copied ? 'Link copiado' : 'Compartilhar'}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar ficha"
              className="inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 bg-[#14161A] text-[#FAF7F1] text-xs uppercase tracking-[0.16em] hover:bg-[#B08D4C] transition-colors rounded-full"
            >
              <X className="w-4 h-4" />
              <span className="hidden sm:inline">Fechar</span>
            </button>
          </div>
        </div>

        <div className="max-w-[1440px] w-full mx-auto px-4 sm:px-8 lg:px-12 py-8 sm:py-14 space-y-10 sm:space-y-14">
          {/* Primary gallery with centered logo watermark and prev/next navigation */}
          {photos.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-4">
                <p className="label-editorial text-[#8A8378]">
                  Galeria Fotográfica ({activePhotoIndex + 1} / {photos.length})
                </p>
              </div>
              <div className="relative aspect-[16/10] max-h-[72vh] w-full bg-[#EFE7DA] overflow-hidden rounded-2xl group">
                <img
                  src={activePhoto}
                  alt={`${title} - imagem ${activePhotoIndex + 1}`}
                  referrerPolicy="no-referrer"
                  decoding="async"
                  className="w-full h-full object-cover"
                />
                <PhotoWatermark size="lg" />

                {photos.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setActivePhotoIndex((prev) => (prev - 1 + photos.length) % photos.length)
                      }
                      aria-label="Foto anterior"
                      className="absolute left-3 sm:left-5 top-1/2 -translate-y-1/2 z-20 p-2.5 sm:p-3 rounded-full bg-[#FAF7F1]/90 hover:bg-[#FAF7F1] text-[#14161A] shadow-md transition-colors"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setActivePhotoIndex((prev) => (prev + 1) % photos.length)}
                      aria-label="Próxima foto"
                      className="absolute right-3 sm:right-5 top-1/2 -translate-y-1/2 z-20 p-2.5 sm:p-3 rounded-full bg-[#FAF7F1]/90 hover:bg-[#FAF7F1] text-[#14161A] shadow-md transition-colors"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </>
                )}
              </div>

              {photos.length > 1 && (
                <div className="flex gap-2.5 overflow-x-auto pb-2">
                  {photos.map((url, idx) => (
                    <button
                      key={`${url}-${idx}`}
                      type="button"
                      onClick={() => setActivePhotoIndex(idx)}
                      className={`shrink-0 w-20 sm:w-28 aspect-[4/3] overflow-hidden border transition-all rounded-xl ${
                        idx === activePhotoIndex
                          ? 'border-[#B08D4C] opacity-100 ring-1 ring-[#B08D4C]'
                          : 'border-[#EFE7DA] opacity-65 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={url}
                        alt={`Miniatura ${idx + 1}`}
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Embedded Video (supports YouTube Shorts, YouTube watch, and direct video files) */}
          {hasVideo && (
            <div className="space-y-4">
              <p className="label-editorial text-[#B08D4C]">Apresentação em Vídeo</p>
              {youtubeEmbedUrl ? (
                <div
                  className={
                    isYouTubeShort
                      ? 'max-w-sm mx-auto aspect-[9/16] w-full bg-[#14161A] overflow-hidden rounded-2xl border border-[#EFE7DA]'
                      : 'aspect-video w-full bg-[#14161A] overflow-hidden rounded-2xl border border-[#EFE7DA]'
                  }
                >
                  <iframe
                    src={youtubeEmbedUrl}
                    title={`Vídeo de ${title}`}
                    loading="lazy"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="w-full h-full border-0"
                  />
                </div>
              ) : (
                <div className="aspect-video w-full bg-[#EFE7DA] overflow-hidden border border-[#EFE7DA] rounded-2xl">
                  <video
                    src={item.videoUrl}
                    poster={activePhoto || undefined}
                    controls
                    playsInline
                    preload="metadata"
                    className="w-full h-full object-contain bg-[#FAF7F1]"
                  />
                </div>
              )}
            </div>
          )}

          {/* Editorial Title, Price & Specs Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 pt-6 border-t border-[#EFE7DA]">
            <div className="lg:col-span-7 space-y-8">
              <div>
                <div className="flex flex-wrap items-center gap-2.5 text-xs uppercase tracking-[0.16em] text-[#8A8378]">
                  <span className="px-3 py-1 rounded-full bg-[#EFE7DA]/70 text-[#14161A]">
                    {isProp ? target.item.tipo : target.item.statusObra}
                  </span>
                  <span>{item.bairro || item.cidade}</span>
                  <span>·</span>
                  <span>{item.cidade}</span>
                  {isProp && target.item.codigo && (
                    <>
                      <span>·</span>
                      <span>Cód. {target.item.codigo}</span>
                    </>
                  )}
                </div>

                <h1 className="mt-4 font-serif-editorial text-3xl sm:text-5xl text-[#14161A] leading-[1.04]">
                  {title}
                </h1>

                {isProp && (target.item.empreendimento || target.item.endereco) && (
                  <p className="mt-3 inline-flex items-start gap-2 text-sm text-[#5E574E]">
                    <MapPin className="w-4 h-4 text-[#B08D4C] shrink-0 mt-0.5" />
                    <span>
                      {target.item.empreendimento && (
                        <strong className="text-[#14161A] mr-1.5">
                          {target.item.empreendimento}
                        </strong>
                      )}
                      {target.item.endereco || `${target.item.bairro} — ${target.item.cidade}`}
                    </span>
                  </p>
                )}

                {isProp ? (
                  <div className="mt-5 flex flex-wrap items-baseline gap-4">
                    {hasDiscount && (
                      <span className="text-base text-[#8A8378] line-through tabular-nums">
                        De {formatBRLWithCents(target.item.precoOriginal)}
                      </span>
                    )}
                    <p className="font-serif-editorial text-3xl sm:text-4xl text-[#B08D4C] tabular-nums">
                      {formatBRL(target.item.preco, target.item.sobConsulta)}
                    </p>
                    {hasDiscount && (
                      <span className="px-3 py-1 rounded-full bg-[#B08D4C]/15 text-[#B08D4C] text-xs font-semibold uppercase tracking-[0.12em]">
                        Economia de{' '}
                        {formatBRL((target.item.precoOriginal || 0) - (target.item.preco || 0))}
                      </span>
                    )}
                  </div>
                ) : (
                  <div className="mt-4 flex flex-wrap gap-6 text-sm text-[#8A8378]">
                    {target.item.construtora && <span>Incorporadora: {target.item.construtora}</span>}
                    <span>Status: {target.item.statusObra}</span>
                    {target.item.entregaPrevista && <span>Entrega: {target.item.entregaPrevista}</span>}
                  </div>
                )}
              </div>

              {descriptionParagraphs.length > 0 && (
                <div className="space-y-4 pt-6 border-t border-[#EFE7DA]">
                  <p className="label-editorial text-[#8A8378]">Descrição</p>
                  <div className="space-y-3.5 text-base text-[#14161A]/85 leading-relaxed">
                    {descriptionParagraphs.map((para, i) => (
                      <p key={i}>{para}</p>
                    ))}
                  </div>
                </div>
              )}

              {item.diferenciais.length > 0 && (
                <div className="pt-6 border-t border-[#EFE7DA]">
                  <p className="label-editorial text-[#8A8378] mb-4">Características da Unidade</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5">
                    {item.diferenciais.map((dif, i) => (
                      <div key={i} className="py-2 border-b border-[#EFE7DA] text-sm text-[#14161A]">
                        {dif}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {isProp &&
                target.item.caracteristicasEmpreendimento &&
                target.item.caracteristicasEmpreendimento.length > 0 && (
                  <div className="pt-6 border-t border-[#EFE7DA]">
                    <p className="label-editorial text-[#8A8378] mb-4">
                      Características do Empreendimento
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5">
                      {target.item.caracteristicasEmpreendimento.map((dif, i) => (
                        <div key={i} className="py-2 border-b border-[#EFE7DA] text-sm text-[#14161A]">
                          {dif}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

              {!isProp && target.item.tipologias.length > 0 && (
                <div className="pt-6 border-t border-[#EFE7DA]">
                  <p className="label-editorial text-[#8A8378] mb-4">Tipologias Disponíveis</p>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-[#EFE7DA] text-[11px] uppercase tracking-[0.16em] text-[#8A8378]">
                          <th className="py-3 pr-4">Planta</th>
                          <th className="py-3 px-4">Quartos</th>
                          <th className="py-3 px-4">Suítes</th>
                          <th className="py-3 px-4">Área</th>
                          <th className="py-3 pl-4 text-right">A partir de</th>
                        </tr>
                      </thead>
                      <tbody className="text-sm tabular-nums">
                        {target.item.tipologias.map((t) => (
                          <tr key={t.id} className="border-b border-[#EFE7DA]">
                            <td className="py-3.5 pr-4 font-medium text-[#14161A]">{t.nome}</td>
                            <td className="py-3.5 px-4 text-[#8A8378]">{t.quartos}</td>
                            <td className="py-3.5 px-4 text-[#8A8378]">{t.suites}</td>
                            <td className="py-3.5 px-4 text-[#8A8378]">{formatArea(t.areaM2)}</td>
                            <td className="py-3.5 pl-4 text-right font-serif-editorial text-lg text-[#B08D4C]">
                              {formatBRL(t.precoAPartir, t.sobConsulta)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>

            <div className="lg:col-span-5">
              <div className="bg-[#FFFDF9] border border-[#EFE7DA] rounded-2xl p-6 sm:p-8 space-y-8 sticky top-24">
                {isProp && (
                  <div>
                    <p className="label-editorial text-[#8A8378] mb-4">Ficha Técnica</p>
                    <div className="grid grid-cols-2 gap-y-4 gap-x-5 tabular-nums">
                      <div>
                        <span className="text-xs text-[#8A8378] block">Categoria</span>
                        <span className="font-serif-editorial text-xl text-[#14161A]">
                          {target.item.tipo}
                        </span>
                      </div>
                      <div>
                        <span className="text-xs text-[#8A8378] block">Finalidade</span>
                        <span className="font-serif-editorial text-xl text-[#14161A] capitalize">
                          {target.item.finalidade}
                        </span>
                      </div>
                      {target.item.areaTotalM2 && target.item.areaTotalM2 > 0 && (
                        <div>
                          <span className="text-xs text-[#8A8378] block">Área total</span>
                          <span className="font-serif-editorial text-xl text-[#14161A]">
                            {formatArea(target.item.areaTotalM2)}
                          </span>
                        </div>
                      )}
                      {target.item.areaTerrenoM2 && target.item.areaTerrenoM2 > 0 && (
                        <div>
                          <span className="text-xs text-[#8A8378] block">Terreno</span>
                          <span className="font-serif-editorial text-xl text-[#14161A]">
                            {formatArea(target.item.areaTerrenoM2)}
                          </span>
                        </div>
                      )}
                      {target.item.areaConstruidaM2 && target.item.areaConstruidaM2 > 0 && (
                        <div>
                          <span className="text-xs text-[#8A8378] block">Área construída</span>
                          <span className="font-serif-editorial text-xl text-[#14161A]">
                            {formatArea(target.item.areaConstruidaM2)}
                          </span>
                        </div>
                      )}
                      <div>
                        <span className="text-xs text-[#8A8378] block">
                          {target.item.tipo === 'Área' ? 'Área útil' : 'Área privativa'}
                        </span>
                        <span className="font-serif-editorial text-xl text-[#14161A]">
                          {formatArea(target.item.areaM2)}
                        </span>
                      </div>
                      {target.item.dimensoes && (
                        <div className="col-span-2">
                          <span className="text-xs text-[#8A8378] block">Dimensões</span>
                          <span className="font-serif-editorial text-xl text-[#14161A]">
                            {target.item.dimensoes}
                          </span>
                        </div>
                      )}
                      <div>
                        <span className="text-xs text-[#8A8378] block">Quartos</span>
                        <span className="font-serif-editorial text-xl text-[#14161A]">
                          {target.item.quartos > 0 ? target.item.quartos : '—'}
                        </span>
                      </div>
                      <div>
                        <span className="text-xs text-[#8A8378] block">Suítes</span>
                        <span className="font-serif-editorial text-xl text-[#14161A]">
                          {target.item.suites > 0 ? target.item.suites : '—'}
                        </span>
                      </div>
                      <div>
                        <span className="text-xs text-[#8A8378] block">Banheiros</span>
                        <span className="font-serif-editorial text-xl text-[#14161A]">
                          {target.item.banheiros > 0 ? target.item.banheiros : '—'}
                        </span>
                      </div>
                      <div>
                        <span className="text-xs text-[#8A8378] block">Vagas</span>
                        <span className="font-serif-editorial text-xl text-[#14161A]">
                          {target.item.vagas > 0 ? target.item.vagas : '—'}
                        </span>
                      </div>
                      {target.item.iptu && target.item.iptu > 0 && (
                        <div>
                          <span className="text-xs text-[#8A8378] block">IPTU</span>
                          <span className="font-serif-editorial text-xl text-[#B08D4C]">
                            {formatBRLWithCents(target.item.iptu)}
                          </span>
                        </div>
                      )}
                      {target.item.condominio && target.item.condominio > 0 && (
                        <div>
                          <span className="text-xs text-[#8A8378] block">Condomínio</span>
                          <span className="font-serif-editorial text-xl text-[#B08D4C]">
                            {formatBRLWithCents(target.item.condominio)}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                <div className="pt-6 border-t border-[#EFE7DA] space-y-4">
                  <p className="label-editorial text-[#B08D4C]">Atendimento Privado</p>
                  <p className="text-sm text-[#8A8378]">
                    {config.nome} · {config.creci}
                  </p>

                  {leadSent ? (
                    <div className="p-4 border border-[#B08D4C] bg-[#FAF7F1] rounded-xl text-xs text-[#14161A] flex items-center gap-2">
                      <Check className="w-4 h-4 text-[#B08D4C] shrink-0" />
                      Interesse enviado para {config.nome}. Retornaremos em breve.
                    </div>
                  ) : (
                    <form
                      onSubmit={async (e) => {
                        e.preventDefault();
                        setLeadError('');
                        if (!leadName.trim() || (!leadPhone.trim() && !leadEmail.trim())) {
                          setLeadError('Informe nome e telefone ou e-mail.');
                          return;
                        }
                        setLeadSending(true);
                        try {
                          const res = await submitSiteLead({
                            nome: leadName.trim(),
                            telefone: leadPhone.trim(),
                            email: leadEmail.trim(),
                            interesse: isProp ? `Imóvel: ${title}` : `Empreendimento: ${title}`,
                            bairro: item.bairro || item.cidade,
                            imovelId: item.id,
                            imovelTitulo: title,
                            mensagem: `Solicitação pela ficha de ${title}`,
                          });
                          if (!res.ok) {
                            setLeadError(res.error || 'Erro ao enviar.');
                            return;
                          }
                          fireGoogleLeadConversion(config, title);
                          setLeadSent(true);
                          setLeadName('');
                          setLeadPhone('');
                          setLeadEmail('');
                        } finally {
                          setLeadSending(false);
                        }
                      }}
                      className="space-y-2.5 pt-1"
                    >
                      {leadError && <p className="text-xs text-[#B08D4C]">{leadError}</p>}
                      <input
                        type="text"
                        required
                        value={leadName}
                        onChange={(e) => setLeadName(e.target.value)}
                        placeholder="Seu nome *"
                        className="w-full px-3.5 py-2.5 bg-[#FAF7F1] border border-[#EFE7DA] focus:border-[#B08D4C] outline-none text-xs text-[#14161A] rounded-xl"
                      />
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <input
                          type="tel"
                          value={leadPhone}
                          onChange={(e) => setLeadPhone(e.target.value)}
                          placeholder="Telefone / WhatsApp"
                          className="w-full px-3.5 py-2.5 bg-[#FAF7F1] border border-[#EFE7DA] focus:border-[#B08D4C] outline-none text-xs text-[#14161A] rounded-xl"
                        />
                        <input
                          type="email"
                          value={leadEmail}
                          onChange={(e) => setLeadEmail(e.target.value)}
                          placeholder="E-mail"
                          className="w-full px-3.5 py-2.5 bg-[#FAF7F1] border border-[#EFE7DA] focus:border-[#B08D4C] outline-none text-xs text-[#14161A] rounded-xl"
                        />
                      </div>
                      <button
                        type="submit"
                        disabled={leadSending}
                        className="w-full py-3 px-6 bg-[#B08D4C] text-[#FFFDF9] text-xs uppercase tracking-[0.18em] flex items-center justify-center gap-2 hover:bg-[#14161A] transition-colors rounded-full disabled:opacity-50"
                      >
                        <Send className="w-3.5 h-3.5" />
                        {leadSending ? 'Enviando...' : 'Solicitar apresentação'}
                      </button>
                    </form>
                  )}

                  <div className="flex flex-col gap-3 pt-2">
                    <a
                      href={getBrokerWhatsAppUrl(config, contactSubject)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full py-3.5 px-6 bg-[#14161A] text-[#FAF7F1] text-xs uppercase tracking-[0.18em] flex items-center justify-center gap-2.5 hover:bg-[#B08D4C] transition-colors rounded-full"
                    >
                      <Phone className="w-3.5 h-3.5" />
                      WhatsApp {config.telefone}
                    </a>
                    <a
                      href={config.instagramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full py-3.5 px-6 border border-[#EFE7DA] bg-[#FAF7F1] text-[#14161A] text-xs uppercase tracking-[0.18em] flex items-center justify-center hover:border-[#B08D4C] transition-colors rounded-full"
                    >
                      Instagram {config.instagram}
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {similarProperties.length > 0 && (
            <div className="pt-12 border-t border-[#EFE7DA]">
              <p className="label-editorial text-[#B08D4C]">Sugestões do Acervo</p>
              <h2 className="mt-2 font-serif-editorial text-3xl sm:text-4xl text-[#14161A]">
                Imóveis semelhantes
              </h2>
              <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
                {similarProperties.map((sim) => (
                  <button
                    key={sim.id}
                    type="button"
                    onClick={() => onSelectSimilar(sim)}
                    className="text-left group border border-[#EFE7DA] bg-[#FFFDF9] rounded-2xl p-4 hover:border-[#B08D4C] transition-colors"
                  >
                    <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#EFE7DA] rounded-xl mb-4">
                      {(sim.capaUrl || sim.fotos[0]) && (
                        <>
                          <img
                            src={sim.capaUrl || sim.fotos[0]}
                            alt={sim.titulo}
                            referrerPolicy="no-referrer"
                            loading="lazy"
                            decoding="async"
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                          <PhotoWatermark size="sm" />
                        </>
                      )}
                    </div>
                    <p className="label-editorial text-[#8A8378]">
                      {sim.tipo} · {sim.bairro}
                    </p>
                    <p className="mt-1 font-serif-editorial text-xl sm:text-2xl text-[#14161A] line-clamp-2">
                      {sim.titulo}
                    </p>
                    <p className="mt-1 font-serif-editorial text-xl text-[#B08D4C] tabular-nums">
                      {formatBRL(sim.preco, sim.sobConsulta)}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
