'use client';

import { useState, type FormEvent } from 'react';
import { ArrowIcon, WhatsAppIcon } from '@/components/museum/Icons';
import type { Locale } from '@/lib/i18n';
import type { Dictionary } from '@/lib/i18n/en';

export function DirectCalculator({
  lang, copy, whatsappHref,
}: {
  lang: Locale;
  copy: Dictionary['showroom']['calculator'];
  whatsappHref: string;
}) {
  const [result, setResult] = useState<{ orders: number; revenue: number } | null>(null);
  const currency = new Intl.NumberFormat(lang, { maximumFractionDigits: 2 });
  const quantity = new Intl.NumberFormat(lang, { maximumFractionDigits: 2 });

  function calculate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const unanswered = Number(form.get('unanswered'));
    const conversion = Number(form.get('conversion'));
    const averageCheck = Number(form.get('averageCheck'));
    const orders = unanswered * conversion / 100;
    setResult({ orders, revenue: orders * averageCheck });
  }

  return (
    <section id="direct-calculator" data-tone="dark" aria-labelledby="calculator-title" className="scroll-mt-24 bg-black py-20 text-bone md:py-28">
      <div className="hall grid gap-8 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-5">
          <h2 id="calculator-title" className="max-w-[16ch] font-display text-[clamp(2.25rem,5.4vw,4.5rem)] leading-[1.04] font-semibold tracking-[-0.04em] text-balance">
            {copy.title}
          </h2>
          <p className="mt-5 max-w-[38ch] leading-relaxed text-bone-2">{copy.description}</p>
        </div>
        <form onSubmit={calculate} onChange={() => setResult(null)} className="rounded-[2rem] bg-wall-2 p-6 ring-1 ring-seam md:p-8 lg:col-span-7">
          <div className="grid gap-5 sm:grid-cols-2">
            {[
              { name: 'unanswered', label: copy.unanswered, max: 1_000_000, placeholder: '30', wide: true },
              { name: 'conversion', label: copy.conversion, max: 100, placeholder: '20', wide: false },
              { name: 'averageCheck', label: copy.averageCheck, max: 1_000_000, placeholder: '150', wide: false },
            ].map((field) => (
              <label key={field.name} className={`flex flex-col gap-2 text-sm font-medium ${field.wide ? 'sm:col-span-2' : ''}`}>
                {field.label}
                <input name={field.name} type="number" inputMode="numeric" min="0" max={field.max} step="1" required
                  placeholder={field.placeholder}
                  className="min-h-12 w-full rounded-xl border border-seam-2 bg-black px-4 text-base text-bone placeholder:text-bone-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action"
                />
              </label>
            ))}
          </div>
          <button type="submit" className="mt-6 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-action px-6 font-medium text-white hover:bg-action-2 sm:w-auto">
            {copy.calculate}
            <ArrowIcon />
          </button>
          <div aria-live="polite">
            {result && (
              <div className="mt-7 border-t border-seam pt-6">
                <dl className="flex flex-wrap gap-x-9 gap-y-4">
                  <div>
                    <dt className="text-sm text-bone-2">{copy.orders}</dt>
                    <dd className="mt-1 font-display text-3xl font-semibold tabular-nums">{quantity.format(result.orders)}</dd>
                  </div>
                  <div>
                    <dt className="text-sm text-bone-2">{copy.revenue}</dt>
                    <dd className="mt-1 font-display text-3xl font-semibold tabular-nums [overflow-wrap:anywhere]">{currency.format(result.revenue)}</dd>
                  </div>
                </dl>
                <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex min-h-12 items-center gap-2 text-sm font-medium underline underline-offset-4">
                  <WhatsAppIcon className="size-4" />
                  {copy.contact}
                </a>
              </div>
            )}
          </div>
          <p className="mt-4 max-w-prose text-sm leading-relaxed text-bone-2">{copy.note}</p>
        </form>
      </div>
    </section>
  );
}
