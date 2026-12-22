import { useRef, useState } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import type { DevelopmentItem, PropertyItem } from '../types';
import { formatArea, formatBRL } from '../lib/format';
import { PhotoWatermark } from './BrandLogo';

export type FeaturedEntry =
  | { kind: 'imovel'; item: PropertyItem }
  | { kind: 'empreendimento'; item: DevelopmentItem };

interface FeaturedCollectionProps {
  items: FeaturedEntry[];
  onSelectProperty: (item: PropertyItem, el: HTMLElement | null) => void;
  onSelectDevelopment: (item: DevelopmentItem, el: HTMLElement | null) => void;
}

export function FeaturedCollection({
  items,
  onSelectProperty,
  onSelectDevelopment,
}: FeaturedCollectionProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);

  if (items.length === 0) return null;

  const updateProgress = () => {
    const el = scrollerRef.current;
    if (!el) return;
    const max = Math.max(1, el.scrollWidth - el.clientWidth);
    setProgress(Math.min(1, Math.max(0, el.scrollLeft / max)));
  };

  const scrollByCard = (dir: -1 | 1) => {
    const el = scrollerRef.current;
    if (!el) return;
    const amount = Math.round(el.clientWidth * 0.72) * dir;
    el.scrollBy({ left: amount, behavior: 'smooth' });
  };

  return (
    <section
      id="colecao"
      className="relative py-16 sm:py-24 bg-[#FFFDF9] border-b border-[#EFE7DA] overflow-hidden cv-auto"
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 mb-8 sm:mb-12 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
        <div>
          <p className="label-editorial text-[#B08D4C]">Seleção Exclusiva</p>
          <h2 className="mt-2 font-serif-editorial text-4xl sm:text-6xl text-[#14161A] leading-none">
            Coleção em <span className="italic text-[#B08D4C]">destaque</span>
          </h2>
        </div>

        <div className="flex items-center gap-4">
          <div className="hidden md:block w-44">
            <div className="h-[1px] w-full bg-[#EFE7DA] overflow-hidden">
              <div
                className="h-full w-full bg-[#B08D4C] origin-left transition-transform duration-150"
                style={{ transform: `scaleX(${Math.max(0.18, progress)})` }}
              />
            </div>
            <p className="mt-2 text-[11px] uppercase tracking-[0.18em] text-[#8A8378]">
              {items.length} {items.length === 1 ? 'destaque' : 'destaques'}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollByCard(-1)}
              aria-label="Anterior"
              className="p-2.5 rounded-full border border-[#EFE7DA] bg-[#FAF7F1] text-[#14161A] hover:border-[#B08D4C] transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollByCard(1)}
              aria-label="Próximo"
              className="p-2.5 rounded-full border border-[#EFE7DA] bg-[#FAF7F1] text-[#14161A] hover:border-[#B08D4C] transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      <div
        ref={scrollerRef}
        onScroll={updateProgress}
        className="flex gap-6 sm:gap-8 px-5 sm:px-8 lg:px-12 overflow-x-auto snap-x snap-mandatory pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {items.map((entry, idx) => {
          const isProp = entry.kind === 'imovel';
          const title = isProp ? entry.item.titulo : entry.item.nome;
          const cover = entry.item.capaUrl || entry.item.fotos[0] || '';
          const neighborhood = entry.item.bairro || entry.item.cidade;
          const priceLabel = isProp
            ? formatBRL(entry.item.preco, entry.item.sobConsulta)
            : entry.item.tipologias.length > 0
              ? (() => {
                  const prices = entry.item.tipologias
                    .map((t) => t.precoAPartir)
                    .filter((p): p is number => typeof p === 'number' && p > 0);
                  return prices.length > 0
                    ? `A partir de ${formatBRL(Math.min(...prices))}`
                    : 'Sob consulta';
                })()
              : 'Sob consulta';

          return (
            <article
              key={`${entry.kind}-${entry.item.id}`}
              data-cursor="Ver imóvel"
              onClick={(e) => {
                const mediaEl = e.currentTarget.querySelector('.featured-media') as HTMLElement | null;
                if (isProp) {
                  onSelectProperty(entry.item, mediaEl);
                } else {
                  onSelectDevelopment(entry.item, mediaEl);
                }
              }}
              className="snap-start shrink-0 w-[82vw] sm:w-[56vw] md:w-[40vw] lg:w-[32vw] cursor-pointer group"
            >
              <div className="featured-media relative aspect-[4/5] w-full overflow-hidden bg-[#EFE7DA] rounded-2xl">
                {cover ? (
                  <>
                    <img
                      src={cover}
                      alt={title}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                    />
                    <PhotoWatermark size="md" />
                  </>
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-[#EFE7DA] to-[#FAF7F1]">
                    <span className="font-serif-editorial text-5xl text-[#B08D4C]">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="mt-3 label-editorial text-[#8A8378]">{neighborhood}</span>
                  </div>
                )}
              </div>

              <div className="pt-4 sm:pt-5 flex items-start justify-between gap-4">
                <div>
                  <p className="label-editorial text-[#8A8378]">
                    {String(idx + 1).padStart(2, '0')} · {isProp ? entry.item.tipo : 'Empreendimento'} · {neighborhood}
                  </p>
                  <h3 className="mt-1.5 font-serif-editorial text-2xl sm:text-3xl text-[#14161A] group-hover:text-[#B08D4C] transition-colors line-clamp-2">
                    {title}
                  </h3>
                  {isProp &&
                    entry.item.precoOriginal &&
                    entry.item.preco &&
                    entry.item.precoOriginal > entry.item.preco &&
                    !entry.item.sobConsulta && (
                      <p className="mt-1 text-xs text-[#8A8378] line-through tabular-nums">
                        De {formatBRL(entry.item.precoOriginal)}
                      </p>
                    )}
                  <p className="mt-1 font-serif-editorial text-xl text-[#B08D4C] tabular-nums">
                    {priceLabel}
                    {isProp && entry.item.areaM2 > 0 ? ` · ${formatArea(entry.item.areaM2)}` : ''}
                  </p>
                </div>
                <ArrowUpRight className="w-5 h-5 text-[#B08D4C] shrink-0 mt-2 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
