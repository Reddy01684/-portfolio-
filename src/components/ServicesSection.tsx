import { useState } from 'react';
import { ArrowUpRight, ChevronDown } from 'lucide-react';
import { SERVICES_DATA } from '../data/portfolioData';
import { Reveal } from './Reveal';

interface ServicesSectionProps {
  onBookService: (serviceTitle: string) => void;
}

export function ServicesSection({ onBookService }: ServicesSectionProps) {
  const [openId, setOpenId] = useState<string | null>(SERVICES_DATA[0].id);

  const toggleService = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <section
      id="services"
      className="relative z-20 mx-auto max-w-[1280px] scroll-mt-20 px-5 py-20 sm:px-8 lg:py-24"
    >
      <Reveal>
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold tracking-[0.24em] text-[#ff4d4d] uppercase">
              Creative Direction &amp; Production
            </p>
            <h2 className="font-display mt-2 text-3xl font-extrabold tracking-tight text-[#f7f4f4] sm:text-4xl lg:text-5xl">
              SERVICES &amp; PRICING<span className="text-[#ff3b3b]">.</span>
            </h2>
          </div>
          <p className="max-w-md text-sm text-[#b7a9aa]">
            Tailored post-production, key-art direction, and shoots scoped to
            your release timeline.
          </p>
        </div>

        <div className="mt-10 space-y-4">
          {SERVICES_DATA.map((service) => {
            const isOpen = openId === service.id;
            const panelId = `service-panel-${service.id}`;
            return (
              <div
                key={service.id}
                className={`glass-crimson rounded-2xl transition-[border-color,box-shadow] duration-200 ${
                  isOpen
                    ? 'border-[#ff3b3b]/55 shadow-[0_0_32px_rgba(229,29,37,0.18)]'
                    : 'hover:border-[#ff3b3b]/40'
                }`}
              >
                <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => toggleService(service.id)}
                    className="flex flex-1 items-start gap-4 text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ff3b3b]"
                  >
                    <span className="font-display mt-0.5 text-sm font-extrabold text-[#ff3b3b] tabular-nums">
                      {service.number}.
                    </span>
                    <div className="min-w-0 flex-1">
                      <h3 className="font-display text-lg font-extrabold text-[#f7f4f4] sm:text-xl">
                        {service.title}
                      </h3>
                      <p className="mt-1 text-sm text-[#b7a9aa]">
                        {service.summary}
                      </p>
                    </div>
                  </button>

                  <div className="flex shrink-0 items-center justify-between gap-3 sm:justify-end">
                    <span className="rounded-full border border-[#ff3a3a]/30 bg-[#e51d25]/12 px-3.5 py-1.5 text-xs font-semibold text-[#ff6b6b] whitespace-nowrap">
                      {service.badge}
                    </span>

                    <button
                      type="button"
                      onClick={() => onBookService(service.title)}
                      className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-full bg-gradient-to-r from-[#e51d25] to-[#ff3b3b] px-4 py-2 text-xs font-semibold text-white shadow-[0_0_20px_rgba(229,29,37,0.4)] whitespace-nowrap transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff3b3b]"
                    >
                      Book Now
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => toggleService(service.id)}
                      aria-label={
                        isOpen
                          ? `Collapse details for ${service.title}`
                          : `Expand details for ${service.title}`
                      }
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#ff3a3a]/25 bg-[#120608] text-[#f7f4f4] transition-colors hover:border-[#ff3b3b]/60"
                    >
                      <ChevronDown
                        className={`h-4 w-4 transition-transform duration-200 ${
                          isOpen ? 'rotate-180 text-[#ff3b3b]' : ''
                        }`}
                      />
                    </button>
                  </div>
                </div>

                {isOpen && (
                  <div
                    id={panelId}
                    className="border-t border-[#ff3a3a]/18 px-5 pb-6 pt-4 sm:px-6 sm:pl-14"
                  >
                    <p className="max-w-3xl text-sm leading-relaxed text-[#dfd3d4] sm:text-base">
                      {service.details}
                    </p>
                    <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-[#b7a9aa]">
                      {service.deliverables.map((item, idx) => (
                        <span key={item} className="inline-flex items-center gap-2">
                          {idx > 0 && (
                            <span aria-hidden="true" className="text-[#ff3b3b]">
                              ·
                            </span>
                          )}
                          <span>{item}</span>
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </Reveal>
    </section>
  );
}
