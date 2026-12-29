import Link from 'next/link';
import Image from 'next/image';

// Official GVC emblem (derived from public/assets/brand/gvc-logo-original.jpeg by scripts/process-logo.mjs)
// with the official wordmark treatment: GLOBAL in navy, VOLUNTEERS light + CORPS bold in amber.
export default function Logo({ variant = 'dark', className = '' }: { variant?: 'dark' | 'light'; className?: string }) {
  const light = variant === 'light';
  const main = light ? '#FFFFFF' : '#0A1B33';
  const accent = light ? '#E9B15F' : '#9C5E10';
  return (
    <Link href="/" aria-label="Global Volunteers Corps — home" className={`inline-flex items-center gap-2.5 no-underline ${className}`}>
      <Image
        src="/assets/brand/gvc-emblem.png"
        alt=""
        width={48}
        height={48}
        priority
        className="h-12 w-12 shrink-0 rounded-full bg-white object-contain"
      />
      <span className="flex flex-col leading-none">
        <span className="font-display text-[1.05rem] font-semibold tracking-[0.16em]" style={{ color: main }}>
          GLOBAL
        </span>
        <span className="mt-1 text-[0.66rem] font-medium uppercase tracking-[0.14em]" style={{ color: accent }}>
          Volunteers<span className="ml-[0.14em] font-extrabold">Corps</span>
        </span>
      </span>
    </Link>
  );
}
