'use client';
import { useState } from 'react';
import { MapPin, ArrowRight } from 'lucide-react';
import Link from 'next/link';

const LOCATIONS = [
  { id: 'accra', name: 'Accra', region: 'Greater Accra Region', x: 252, y: 392, desc: 'GVC headquarters at the World Trade Center. National partnerships, diaspora engagement and policy work.', href: '/projects/ghana-diaspora-volunteerism-initiative' },
  { id: 'agomeda', name: 'Agomeda', region: 'Dangme West, Greater Accra', x: 272, y: 396, desc: 'Digital Literacy Drive: a 30-seat solar-powered community ICT centre and local trainer development.', href: '/projects/agomeda-ict-project' },
  { id: 'winneba', name: 'Winneba', region: 'Central Region', x: 226, y: 402, desc: 'Engagement with the University of Education, Winneba on volunteerism in academia.', href: '/partnerships' },
  { id: 'ho', name: 'Ho', region: 'Volta Region', x: 302, y: 330, desc: 'Land reclamation and afforestation collaboration with DRI and World Vision.', href: '/programs/sustainable-development' },
  { id: 'mepe', name: 'Mepe', region: 'Volta Region', x: 300, y: 366, desc: 'Medical Outreach Project: relief and public health support after the Akosombo Dam spillage.', href: '/projects/medical-outreach-project' },
  { id: 'battor', name: 'Battor', region: 'Volta Region', x: 310, y: 392, desc: 'Medical Outreach Project: one of seven communities reached in the Volta Region response.', href: '/projects/medical-outreach-project' },
];

export default function GhanaMap() {
  const [active, setActive] = useState(LOCATIONS[0]);
  return (
    <div className="grid items-center gap-8 lg:grid-cols-[1.1fr_1fr]">
      <div className="relative rounded-sm border border-white/10 bg-ink-900 p-4 sm:p-8">
        <svg viewBox="0 0 400 480" className="mx-auto w-full max-w-[420px]" role="img" aria-label="Map of Ghana showing GVC programme locations">
          <defs>
            <linearGradient id="gvcMapFill" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#173A63" />
              <stop offset="100%" stopColor="#0C2242" />
            </linearGradient>
          </defs>
          <path
            d="M120 20 L170 10 L215 35 L240 20 L260 60 L300 90 L340 120 L330 150 L360 200 L350 250 L370 320 L340 380 L300 400 L280 440 L240 450 L220 420 L180 440 L150 420 L140 380 L100 360 L80 320 L90 260 L70 220 L90 180 L80 130 L110 90 L105 50 Z"
            fill="url(#gvcMapFill)" stroke="#D99A3E" strokeOpacity="0.55" strokeWidth="1.5" strokeLinejoin="round"
          />
          <text x="200" y="210" textAnchor="middle" className="fill-white/25" style={{ fontSize: 15, letterSpacing: 5, fontWeight: 700 }}>GHANA</text>
          {LOCATIONS.map((loc) => {
            const on = active.id === loc.id;
            return (
              <g key={loc.id}>
                {on && <circle cx={loc.x} cy={loc.y} r="15" fill="#D99A3E" opacity="0.25" className="animate-pulse" />}
                <circle cx={loc.x} cy={loc.y} r={on ? 6.5 : 4.5} fill={on ? '#F0D3A2' : '#D99A3E'} stroke="#0A1B33" strokeWidth="1.5" />
                <text x={loc.x + 11} y={loc.y + 4} style={{ fontSize: 11, fontWeight: 700 }} fill={on ? '#FFFFFF' : 'rgba(255,255,255,0.65)'}>{loc.name}</text>
              </g>
            );
          })}
        </svg>
        <p className="mt-2 text-center text-[0.68rem] uppercase tracking-eyebrow text-white/40">Illustrative map · Ghana programme locations</p>
      </div>
      <div>
        <div className="flex flex-wrap gap-2">
          {LOCATIONS.map((loc) => (
            <button
              key={loc.id}
              onClick={() => setActive(loc)}
              aria-pressed={active.id === loc.id}
              className={`rounded-sm border px-3 py-1.5 text-xs font-bold uppercase tracking-wider transition-colors ${active.id === loc.id ? 'border-gold-300 bg-gold-300 text-ink-900' : 'border-white/20 text-white/70 hover:border-gold-300 hover:text-white'}`}
            >
              {loc.name}
            </button>
          ))}
        </div>
        <div className="mt-6 rounded-sm border border-white/10 bg-white/[0.04] p-6">
          <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-eyebrow text-gold-300"><MapPin size={14} /> {active.region}</p>
          <h3 className="mt-2 font-display text-3xl text-white">{active.name}</h3>
          <p className="mt-3 text-sm leading-relaxed text-white/70">{active.desc}</p>
          <Link href={active.href} className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-gold-200 no-underline hover:text-white">
            Explore related work <ArrowRight size={15} />
          </Link>
        </div>
      </div>
    </div>
  );
}
