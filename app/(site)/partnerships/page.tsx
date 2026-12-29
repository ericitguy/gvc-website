import type { Metadata } from 'next';
import { Handshake, CheckCircle2 } from 'lucide-react';
import Reveal from '@/components/site/Reveal';
import { SectionHeader } from '@/components/site/Cards';
import { PartnershipForm } from '@/components/site/Forms';
import { getPartners } from '@/lib/content';

export const metadata: Metadata = {
  title: 'Partnerships and Collaboration',
  description: 'GVC partners with institutions, government agencies, universities, development organisations and community groups to advance volunteerism and community development.',
  alternates: { canonical: '/partnerships' },
};

export default function PartnershipsPage() {
  const partners = getPartners();
  const grouped = partners.reduce<Record<string, typeof partners>>((acc, p) => {
    const k = p.type || 'Partner';
    (acc[k] = acc[k] || []).push(p);
    return acc;
  }, {});

  return (
    <>
      <section className="bg-ink-950">
        <div className="container-page py-20 sm:py-28">
          <p className="eyebrow-light"><span className="kicker-line" /> Partnerships and collaboration</p>
          <h1 className="mt-4 max-w-4xl font-display text-4xl font-medium leading-tight text-white sm:text-5xl lg:text-6xl">We go further together</h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-white/75">GVC works with government institutions, universities, development partners, media organisations and community groups to advance volunteerism and community-led development.</p>
        </div>
      </section>

      <section className="section bg-white">
        <div className="container-page">
          <SectionHeader eyebrow="Our partners and collaborators" title="Institutions we work with" intro="Each entry reflects GVC's published partnerships, engagements and collaborative activities." />
          <div className="space-y-10">
            {Object.entries(grouped).map(([type, list]) => (
              <div key={type}>
                <h3 className="mb-4 text-xs font-bold uppercase tracking-eyebrow text-gold-600">{type}</h3>
                <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                  {list.map((p, i) => (
                    <Reveal key={p.id} delay={(i % 3) * 0.05}>
                      <article className="card h-full p-6">
                        <span className="flex h-10 w-10 items-center justify-center rounded-sm bg-brand-50 text-brand-600"><Handshake size={18} /></span>
                        <h4 className="mt-4 font-display text-xl font-medium leading-snug text-ink-900">{p.name}</h4>
                        <p className="mt-2 text-sm leading-relaxed text-ink-700/80">{p.description}</p>
                        {p.website && <a href={p.website} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block text-xs font-bold text-brand-600 underline">Visit website</a>}
                      </article>
                    </Reveal>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section bg-sand-50">
        <div className="container-page grid gap-12 lg:grid-cols-[1fr_1.2fr]">
          <div>
            <p className="eyebrow"><span className="kicker-line" /> Partner with us</p>
            <h2 className="mt-3 display-md">Partnership opportunities</h2>
            <p className="lead mt-5">GVC welcomes collaboration with organisations that share its mission. We work with:</p>
            <ul className="mt-6 space-y-3">
              {[
                'Strategic partnerships on long-term programmes',
                'Institutional collaboration with public agencies',
                'Corporate partnerships and employee volunteering',
                'Development partners and funders',
                'Academic institutions promoting volunteerism in education',
                'Community partnerships with local organisations',
              ].map((x) => (
                <li key={x} className="flex items-start gap-3 text-sm leading-relaxed text-ink-700/85"><CheckCircle2 size={18} className="mt-0.5 shrink-0 text-gold-500" /> {x}</li>
              ))}
            </ul>
          </div>
          <div className="card p-6 sm:p-8">
            <h2 className="mb-5 font-display text-2xl text-ink-900">Partnership inquiry</h2>
            <PartnershipForm />
          </div>
        </div>
      </section>
    </>
  );
}
