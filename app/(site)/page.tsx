import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, ArrowUpRight, MapPin, ShieldCheck, Users, HeartHandshake, Globe2 } from 'lucide-react';
import Reveal from '@/components/site/Reveal';
import GhanaMap from '@/components/site/GhanaMap';
import { SectionHeader, ProgramCard, ProjectCard, PostCard, StoryCard } from '@/components/site/Cards';
import { getSettings, getPrograms, getProjects, getPosts, getStories, getPartners } from '@/lib/content';
import { jsonLdString } from '@/lib/utils';
import { metaDescription, metaTitle } from '@/lib/seo';

export async function generateMetadata(): Promise<Metadata> {
  const s = getSettings();
  const t = metaTitle(s.seoTitle || s.siteName, s.siteName);
  return {
    title: typeof t === 'string' ? { absolute: t } : t,
    description: metaDescription(s.seoDescription),
    alternates: { canonical: '/' },
  };
}

export default function HomePage() {
  const s = getSettings();
  const programs = getPrograms();
  const projects = getProjects().filter((p) => p.featured).slice(0, 3);
  const posts = getPosts(3);
  const stories = getStories().slice(0, 3);
  const partners = getPartners();

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'NGO',
    name: s.siteName,
    alternateName: s.shortName,
    url: process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',
    logo: '/assets/brand/gvc-logo.png',
    foundingDate: s.founded,
    email: s.email,
    telephone: s.phone,
    description: s.seoDescription,
    address: { '@type': 'PostalAddress', streetAddress: s.addressLine1, addressLocality: 'Accra', addressCountry: 'GH' },
    mission: s.mission,
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(jsonLd) }} />

      {/* HERO */}
      <section className="relative isolate overflow-hidden bg-ink-950">
        <Image
          src="/assets/backgrounds/hero-volunteers.jpg"
          alt="Global Volunteers Corps volunteers standing together after a community outreach"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center opacity-60"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-ink-950 via-ink-950/75 to-brand-900/40" aria-hidden="true" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-ink-950 to-transparent" aria-hidden="true" />
        <div className="container-page relative flex min-h-[82vh] flex-col justify-center py-20 sm:min-h-[88vh]">
          <div className="max-w-4xl">
            <p className="eyebrow-light motion-safe:animate-fade-up">
              <span className="kicker-line" /> International NGO · Established {s.founded}
            </p>
            <h1 className="mt-6 font-display text-[2.7rem] font-medium leading-[1.03] tracking-[-0.02em] text-white motion-safe:animate-fade-up sm:text-6xl lg:text-[5.2rem]">
              A world where every community is <span className="text-gold-300">empowered to thrive.</span>
            </h1>
            <p className="mt-7 max-w-2xl text-lg leading-relaxed text-white/80 motion-safe:animate-fade-up sm:text-xl">
              Global Volunteers Corps mobilises volunteers and active citizens to advance sustainable development, education, healthcare and cultural understanding — starting with communities in Ghana.
            </p>
            <div className="mt-9 flex flex-wrap gap-3 motion-safe:animate-fade-up">
              <Link href="/volunteer" className="btn-primary">Become a volunteer <ArrowRight size={16} /></Link>
              <Link href="/programs" className="btn-outline-light">Explore our work</Link>
            </div>
            <div className="mt-12 flex flex-wrap gap-x-10 gap-y-4 text-sm text-white/70">
              <span className="inline-flex items-center gap-2"><ShieldCheck size={17} className="text-gold-300" /> Founded in {s.founded}</span>
              <span className="inline-flex items-center gap-2"><MapPin size={17} className="text-gold-300" /> Headquartered in Accra, Ghana</span>
              <span className="inline-flex items-center gap-2"><Globe2 size={17} className="text-gold-300" /> {programs.length} core focus areas</span>
            </div>
          </div>
        </div>
      </section>

      {/* STATS BAND */}
      <section className="border-b border-ink-900/10 bg-sand-50">
        <div className="container-page grid grid-cols-2 gap-px overflow-hidden py-0 lg:grid-cols-4">
          {s.stats?.map((st, i) => (
            <div key={i} className={`px-2 py-8 sm:px-6 ${i < s.stats.length - 1 ? 'lg:border-r lg:border-ink-900/10' : ''}`}>
              <p className="font-display text-4xl font-medium text-brand-600 sm:text-5xl">{st.value}</p>
              <p className="mt-1.5 text-sm font-bold leading-snug text-ink-900">{st.label}</p>
              {st.note && <p className="mt-1 text-xs text-ink-700/60">{st.note}</p>}
            </div>
          ))}
        </div>
      </section>

      {/* ORGANISATIONAL INTRODUCTION */}
      <section className="section bg-white">
        <div className="container-page grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <Reveal>
            <div className="relative">
              <div className="relative aspect-[4/5] overflow-hidden rounded-sm bg-sand-100">
                <Image src="/assets/backgrounds/hero-community.jpg" alt="GVC volunteers with community members" fill sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover" />
              </div>
              <div className="absolute -bottom-6 -right-4 hidden w-56 rounded-sm bg-brand-600 p-6 text-white shadow-lift sm:block lg:-right-8">
                <p className="font-display text-4xl font-medium text-gold-300">2023</p>
                <p className="mt-1 text-sm font-semibold leading-snug text-white/85">Established as an international NGO</p>
              </div>
            </div>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="eyebrow"><span className="kicker-line" /> Welcome to Global Volunteers Corps</p>
            <h2 className="mt-4 display-md">Empowering people and communities through volunteerism.</h2>
            <p className="lead mt-6">
              Global Volunteers Corps (GVC) is an international non-governmental organisation dedicated to promoting volunteerism and active citizenship for positive social change. Established in 2023, GVC mobilises volunteers and implements impactful projects.
            </p>
            <div className="mt-8 grid gap-6 sm:grid-cols-2">
              <div className="border-l-2 border-gold-400 pl-4">
                <h3 className="font-sans text-xs font-bold uppercase tracking-eyebrow text-gold-600">Our mission</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-700/85">{s.mission}</p>
              </div>
              <div className="border-l-2 border-brand-300 pl-4">
                <h3 className="font-sans text-xs font-bold uppercase tracking-eyebrow text-brand-600">Our vision</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-700/85">{s.vision}</p>
              </div>
            </div>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link href="/about" className="btn-navy">About GVC <ArrowRight size={15} /></Link>
              <Link href="/about/history" className="btn-outline">Our history</Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* FEATURED PROGRAMMES */}
      <section className="section bg-sand-50">
        <div className="container-page">
          <SectionHeader
            eyebrow="Our focus areas"
            title="Programmes that build lasting community impact"
            intro="Every GVC programme addresses a real community need, from sustainable development and digital literacy to health outreach and cultural exchange."
            link={{ label: 'All programmes', href: '/programs' }}
          />
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {programs.map((p, idx) => (
              <Reveal key={p.id} delay={idx * 0.05}><ProgramCard program={p} index={idx} /></Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURED PROJECTS */}
      <section className="section bg-white">
        <div className="container-page">
          <SectionHeader
            eyebrow="Projects"
            title="Work on the ground"
            intro="Selected GVC projects and initiatives, from emergency response in the Volta Region to a solar-powered digital learning centre in Agomeda."
            link={{ label: 'View all projects', href: '/projects' }}
          />
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {projects.map((p, idx) => (
              <Reveal key={p.id} delay={idx * 0.05}><ProjectCard project={p} /></Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* GLOBAL PRESENCE */}
      <section className="section-dark section">
        <div className="container-page">
          <SectionHeader
            light
            eyebrow="Global presence"
            title="Rooted in Ghana, connected to the world"
            intro="Our active programmes are based in Ghana, with a growing network of volunteers and diaspora professionals worldwide."
            link={{ label: 'Our global presence', href: '/about/global-presence' }}
          />
          <GhanaMap />
        </div>
      </section>

      {/* IMPACT STORIES */}
      {stories.length > 0 && (
        <section className="section bg-sand-50">
          <div className="container-page">
            <SectionHeader
              eyebrow="Impact stories"
              title="Real work, real communities"
              intro="Stories from GVC projects, told through the places and people involved."
              link={{ label: 'All impact stories', href: '/impact' }}
            />
            <div className="grid gap-8 md:grid-cols-3">
              {stories.map((st, idx) => (
                <Reveal key={st.id} delay={idx * 0.05}><StoryCard story={st} /></Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* PARTNERSHIPS */}
      {partners.length > 0 && (
        <section className="border-y border-ink-900/10 bg-white py-14">
          <div className="container-page">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="eyebrow"><span className="kicker-line" /> Partnerships &amp; collaboration</p>
                <h2 className="mt-2 font-display text-2xl font-medium text-ink-900 sm:text-3xl">Working with institutions that share our mission</h2>
              </div>
              <Link href="/partnerships" className="inline-flex items-center gap-2 text-sm font-bold text-brand-600 no-underline hover:text-brand-700">
                Partner with us <ArrowUpRight size={15} />
              </Link>
            </div>
            <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {partners.slice(0, 10).map((p) => (
                <div key={p.id} className="flex min-h-[84px] flex-col justify-center rounded-sm border border-ink-900/10 bg-sand-50 px-4 py-4">
                  <p className="text-sm font-bold leading-snug text-ink-900">{p.name}</p>
                  <p className="mt-1 text-[0.68rem] font-semibold uppercase tracking-wider text-gold-600">{p.type}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* LATEST NEWS */}
      <section className="section bg-white">
        <div className="container-page">
          <SectionHeader
            eyebrow="Newsroom"
            title="Latest news and announcements"
            link={{ label: 'All news', href: '/news' }}
          />
          <div className="grid gap-6 md:grid-cols-3">
            {posts.map((post, idx) => (
              <Reveal key={post.id} delay={idx * 0.05}><PostCard post={post} /></Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* GET INVOLVED */}
      <section className="section bg-sand-50">
        <div className="container-page">
          <SectionHeader
            eyebrow="Get involved"
            title="There is a place for you at GVC"
            intro="Whether you are a student, a professional or a retiree, you can contribute your skills and time to meaningful volunteer projects."
            align="center"
          />
          <div className="grid gap-6 md:grid-cols-3">
            {[
              { icon: Users, title: 'Become a volunteer', body: 'Join a global group of volunteers and active citizens. On-site and remote opportunities are available across our focus areas.', href: '/volunteer', cta: 'Apply to volunteer' },
              { icon: HeartHandshake, title: 'Partner with us', body: 'Institutional, corporate, development and community partners collaborate with GVC on programmes and initiatives.', href: '/partnerships', cta: 'Start a partnership' },
              { icon: ShieldCheck, title: 'Support our work', body: 'Support a GVC initiative through resources, expertise or in-kind contributions. Contact our team to discuss giving.', href: '/support', cta: 'Support GVC' },
            ].map((item, idx) => (
              <Reveal key={item.title} delay={idx * 0.06}>
                <Link href={item.href} className="card card-hover group flex h-full flex-col p-8 no-underline">
                  <span className="flex h-12 w-12 items-center justify-center rounded-sm bg-brand-50 text-brand-600"><item.icon size={22} /></span>
                  <h3 className="mt-6 font-display text-2xl font-medium text-ink-900">{item.title}</h3>
                  <p className="mt-3 flex-1 text-sm leading-relaxed text-ink-700/80">{item.body}</p>
                  <span className="mt-6 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand-600">
                    {item.cta} <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
                  </span>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* CTA BAND */}
      <section className="relative isolate overflow-hidden bg-ink-950">
        <Image src="/assets/backgrounds/hero-outreach.jpg" alt="" fill sizes="100vw" className="object-cover opacity-30" />
        <div className="absolute inset-0 bg-gradient-to-r from-ink-950 via-ink-950/85 to-ink-950/40" aria-hidden="true" />
        <div className="container-page relative py-20 sm:py-24">
          <div className="max-w-2xl">
            <p className="eyebrow-light"><span className="kicker-line" /> Join the movement</p>
            <h2 className="mt-4 font-display text-3xl font-medium leading-tight text-white sm:text-5xl">Together, we can empower communities and create lasting global change.</h2>
            <p className="mt-5 text-lg text-white/70">Volunteer your skills, partner with us, or support a GVC initiative.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/get-involved" className="btn-primary">Get involved <ArrowRight size={16} /></Link>
              <Link href="/contact" className="btn-outline-light">Contact us</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
