import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Globe2, Briefcase, HeartHandshake, Sparkles, Users2, CheckCircle2 } from 'lucide-react';
import Reveal from '@/components/site/Reveal';
import { SectionHeader } from '@/components/site/Cards';
import { VolunteerForm } from '@/components/site/Forms';
import { getOpportunities } from '@/lib/content';

export const metadata: Metadata = {
  title: 'Volunteer with GVC',
  description: 'Volunteer with Global Volunteers Corps. Explore opportunities in education, health, sustainable development and cultural exchange, and submit your application online.',
  alternates: { canonical: '/volunteer' },
};

const WHY = [
  { icon: HeartHandshake, title: 'Meaningful projects', body: 'Our projects address real community needs — from education and health to environmental conservation. Your efforts have a lasting impact on the people you serve.' },
  { icon: Globe2, title: 'Cultural immersion', body: 'Immerse yourself in diverse cultures, learn from local traditions, and broaden your global perspective through genuine cultural exchange.' },
  { icon: Briefcase, title: 'Professional development', body: 'Work alongside experienced professionals and community members, and gain hands-on experience that builds your skills.' },
  { icon: Sparkles, title: 'Personal growth', body: 'Challenge yourself, step out of your comfort zone, and develop empathy, resilience and a deeper understanding of service.' },
  { icon: Users2, title: 'Supportive community', body: 'Join a global network of like-minded volunteers, forge lasting friendships and be part of a community dedicated to making a difference.' },
];

const FAQ = [
  { q: 'Who can apply to volunteer with GVC?', a: 'GVC invites individuals from all backgrounds and experiences. Whether you are a student, a professional or a retiree, there are opportunities to contribute your skills and time.' },
  { q: 'Where does GVC work?', a: 'GVC\'s active programmes are based in Ghana, including Accra, the Greater Accra Region (Agomeda) and the Volta Region. The Ghana Diaspora Volunteerism Initiative engages Ghanaians abroad.' },
  { q: 'Can I volunteer remotely?', a: 'Yes. Some roles can be delivered on-site in Ghana and others can be delivered remotely, depending on the project and the skills you offer. State your preference in your application.' },
  { q: 'How is my application reviewed?', a: 'Applications are stored securely in the GVC content management system and reviewed by our volunteer coordinator. Our team will contact you about next steps using the email address you provide.' },
  { q: 'What happens after I submit my application?', a: 'You receive a confirmation reference (for example GVC-V-1). The GVC team reviews your application and contacts you to discuss suitable opportunities and availability.' },
  { q: 'How can I contact the GVC team about volunteering?', a: 'Email info@globalvolunteercorps.org or call +233 24 347 3922. You can also use the contact page and select the Volunteering department.' },
];

export default function VolunteerPage() {
  const opportunities = getOpportunities();
  return (
    <>
      <section className="relative isolate overflow-hidden bg-ink-950">
        <div className="container-page relative py-20 sm:py-28">
          <p className="eyebrow-light"><span className="kicker-line" /> Volunteer with GVC</p>
          <h1 className="mt-4 max-w-4xl font-display text-4xl font-medium leading-tight text-white sm:text-5xl lg:text-6xl">Join a global group of volunteers and active citizens</h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-white/75">Contribute your skills, knowledge and compassion to community development, education, healthcare and other vital initiatives.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#apply" className="btn-primary">Apply now <ArrowRight size={15} /></a>
            <Link href="/projects" className="btn-outline-light">See our projects</Link>
          </div>
        </div>
      </section>

      <section className="section bg-white">
        <div className="container-page">
          <SectionHeader eyebrow="Why volunteer with GVC?" title="An experience that changes lives — including yours" intro="Volunteering with Global Volunteers Corps is life-changing. Here is what you can expect." />
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {WHY.map((w, i) => (
              <Reveal key={w.title} delay={i * 0.05}>
                <div className="card h-full p-7">
                  <span className="flex h-12 w-12 items-center justify-center rounded-sm bg-brand-50 text-brand-600"><w.icon size={22} /></span>
                  <h3 className="mt-5 font-display text-xl font-medium text-ink-900">{w.title}</h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-ink-700/80">{w.body}</p>
                </div>
              </Reveal>
            ))}
            <Reveal delay={0.25}>
              <div className="flex h-full flex-col justify-between rounded-sm bg-ink-950 p-7 text-white">
                <div>
                  <h3 className="font-display text-2xl text-white">Ready to apply?</h3>
                  <p className="mt-2 text-sm leading-relaxed text-white/70">Complete the application form below. It takes about five minutes.</p>
                </div>
                <a href="#apply" className="btn-primary mt-6">Start application <ArrowRight size={15} /></a>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="section bg-sand-50">
        <div className="container-page">
          <SectionHeader eyebrow="Available opportunities" title="Volunteer pathways" intro="Current volunteer pathways across GVC's focus areas. You can also apply for a general role." />
          <div className="grid gap-6 md:grid-cols-2">
            {opportunities.map((o, i) => (
              <Reveal key={o.id} delay={i * 0.05}>
                <article className="card h-full p-7">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="chip">{o.mode}</span>
                    <span className="chip">{o.commitment}</span>
                  </div>
                  <h3 className="mt-4 font-display text-2xl font-medium text-ink-900">{o.title}</h3>
                  <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-gold-600">{o.location}</p>
                  <p className="mt-3 text-sm leading-relaxed text-ink-700/80">{o.description}</p>
                  <p className="mt-4 text-xs text-ink-700/70"><span className="font-bold uppercase tracking-wider text-ink-900">Skills sought:</span> {o.skills}</p>
                </article>
              </Reveal>
            ))}
          </div>
          <div className="mt-8 rounded-sm border border-ink-900/10 bg-white p-7">
            <h2 className="font-display text-2xl text-ink-900">Requirements and guidelines</h2>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {[
                'Commitment to GVC\'s mission of volunteerism and active citizenship.',
                'Respect for local cultures, traditions and community partners.',
                'Relevant skills or a willingness to learn and contribute.',
                'Reliability and clear communication with the GVC team.',
                'Completion of the online application and consent to data processing.',
                'Availability stated clearly so we can match you to a project.',
              ].map((g) => (
                <li key={g} className="flex items-start gap-2.5 text-sm leading-relaxed text-ink-700/85"><CheckCircle2 size={17} className="mt-0.5 shrink-0 text-gold-500" /> {g}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section id="apply" className="section bg-white scroll-mt-24">
        <div className="container-page grid gap-12 lg:grid-cols-[1fr_1.3fr]">
          <div>
            <p className="eyebrow"><span className="kicker-line" /> Application</p>
            <h2 className="mt-3 display-md">Volunteer application</h2>
            <p className="lead mt-5">Complete the form and our volunteer coordinator will review your application. Fields marked * are required.</p>
            <div className="mt-8 rounded-sm border border-ink-900/10 bg-sand-50 p-6 text-sm leading-relaxed text-ink-700/80">
              <p className="font-bold text-ink-900">Need help?</p>
              <p className="mt-2">Email <a className="font-semibold text-brand-600 underline" href="mailto:info@globalvolunteercorps.org">info@globalvolunteercorps.org</a> or call <a className="font-semibold text-brand-600 underline" href="tel:+233243473922">+233 24 347 3922</a>.</p>
              <p className="mt-3 text-xs text-ink-700/60">Your application is stored securely and is only accessible to authorised GVC staff.</p>
            </div>
          </div>
          <div className="card p-6 sm:p-8">
            <VolunteerForm />
          </div>
        </div>
      </section>

      <section className="section bg-sand-50">
        <div className="container-page">
          <SectionHeader eyebrow="FAQ" title="Frequently asked questions" />
          <div className="max-w-3xl divide-y divide-ink-900/10 rounded-sm border border-ink-900/10 bg-white">
            {FAQ.map((f) => (
              <details key={f.q} className="group p-6">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-base font-bold text-ink-900">
                  {f.q}
                  <span className="text-gold-500 transition-transform group-open:rotate-45" aria-hidden="true">+</span>
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-ink-700/80">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
