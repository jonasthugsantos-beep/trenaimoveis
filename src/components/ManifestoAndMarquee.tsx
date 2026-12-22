import type { BrokerConfig } from '../types';

interface ManifestoAndMarqueeProps {
  config: BrokerConfig;
}

export function ManifestoAndMarquee({ config }: ManifestoAndMarqueeProps) {
  const marqueeItems = [
    'Imóveis Alto Padrão',
    '+16 Anos de Excelência',
    '+700 Imóveis Vendidos',
    config.cidadeAtuacao || 'Mogi das Cruzes/SP',
  ];

  const pillars = [
    {
      num: '+16',
      title: 'Anos de Excelência',
      desc: `Tradição consolidada em ${config.cidadeAtuacao}, unindo consultoria patrimonial, transparência e segurança jurídica em cada negociação.`,
    },
    {
      num: '+700',
      title: 'Imóveis Vendidos',
      desc: 'Mais de 700 imóveis comercializados nos últimos 15 anos nos principais condomínios e bairros nobres da região.',
    },
    {
      num: '9.124',
      title: 'Seguidores no Instagram',
      desc: `Comunidade ativa em ${config.instagram} com 570 publicações sobre M. Essence, Veredas, Monterey V., Real Park e Bella Cittá.`,
    },
  ];

  return (
    <>
      <section className="relative py-20 sm:py-32 lg:py-36 px-5 sm:px-8 lg:px-12 bg-[#FAF7F1] border-t border-[#EFE7DA] cv-auto">
        <div className="max-w-[1440px] mx-auto space-y-16 sm:space-y-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <div className="lg:col-span-3">
              <p className="label-editorial text-[#8A8378]">Imobiliária</p>
              <p className="mt-3 text-sm text-[#8A8378]">{config.creci}</p>
            </div>

            <div className="lg:col-span-9">
              <h2 className="font-serif-editorial font-normal text-[#14161A] leading-[1.06] tracking-[-0.02em] text-[clamp(2.15rem,5.2vw,4.9rem)] [text-wrap:balance]">
                Mais de 16 anos de excelência conectando famílias a imóveis de alto padrão em Mogi das Cruzes.
              </h2>

              <div className="mt-8 sm:mt-12 pt-8 border-t border-[#EFE7DA] flex flex-wrap items-center justify-between gap-6">
                <p className="text-sm sm:text-base text-[#8A8378] max-w-xl leading-relaxed">
                  Especialistas em vendas, locações com garantia para locadores e locatários e condomínios fechados em {config.cidadeAtuacao}.
                </p>
                <span className="font-serif-editorial italic text-2xl text-[#B08D4C]">
                  {config.nome}
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
            {pillars.map((pillar) => (
              <div
                key={pillar.num}
                className="bg-[#FFFDF9] border border-[#EFE7DA] rounded-2xl p-7 sm:p-8 space-y-4 hover:border-[#B08D4C]/60 transition-colors"
              >
                <span className="font-serif-editorial text-4xl text-[#B08D4C] tabular-nums block">
                  {pillar.num}
                </span>
                <h3 className="font-serif-editorial text-2xl sm:text-3xl text-[#14161A]">
                  {pillar.title}
                </h3>
                <p className="text-sm text-[#8A8378] leading-relaxed">{pillar.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div
        aria-hidden="true"
        className="py-7 sm:py-10 border-y border-[#EFE7DA] bg-[#FFFDF9] overflow-hidden select-none"
      >
        <div className="marquee-track flex w-max items-center whitespace-nowrap">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex items-center">
              {marqueeItems.map((item, idx) => (
                <span key={`${dup}-${idx}`} className="flex items-center">
                  <span className="font-serif-editorial marquee-hollow text-[clamp(2.25rem,5.4vw,4.75rem)] leading-none px-6 sm:px-10 tracking-tight">
                    {item}
                  </span>
                  <span className="text-[#B08D4C] text-xl">·</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
