import type { Metadata } from 'next';
import { EventCard } from '@/components/site/Cards';
import { getEvents } from '@/lib/content';

export const metadata: Metadata = {
  title: 'Events and Activities',
  description: 'GVC events, launches, outreach activities and convenings in Ghana.',
  alternates: { canonical: '/events' },
};

export default function EventsPage() {
  const events = getEvents();
  return (
    <>
      <section className="bg-ink-950">
        <div className="container-page py-20 sm:py-24">
          <p className="eyebrow-light"><span className="kicker-line" /> Events and activities</p>
          <h1 className="mt-4 max-w-3xl font-display text-4xl font-medium leading-tight text-white sm:text-5xl">Where GVC meets communities and partners</h1>
          <p className="mt-5 max-w-2xl text-lg text-white/70">Launches, outreach visits, celebrations and convenings organised or supported by Global Volunteers Corps.</p>
        </div>
      </section>
      <section className="section bg-sand-50">
        <div className="container-page grid gap-6">
          {events.map((e) => <EventCard key={e.id} event={e} />)}
          {events.length === 0 && <p className="text-ink-700/70">No events have been published yet.</p>}
        </div>
      </section>
    </>
  );
}
