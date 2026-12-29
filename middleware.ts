import { NextResponse, type NextRequest } from 'next/server';

// Legacy WordPress URLs → new information architecture as permanent redirects.
const EXACT: Record<string, string> = {
  '/medical-outreach-project': '/projects/medical-outreach-project',
  '/agomeda-ict-project': '/projects/agomeda-ict-project',
  '/volunteer-2': '/volunteer',
  '/blog': '/news',
  '/donate': '/support',
  '/stephen-kwaku-darku-president': '/leadership',
  '/grace-yaa-ackah-country-director-ghana': '/leadership',
  '/eric-appiah-it-director': '/leadership',
  '/emmanuel-yao-amegavi-sosu-international-relations-director': '/leadership',
  '/2025/05/20/2550': '/news/gvc-constructive-meeting-university-of-ghana',
};

function moved(req: NextRequest, dest: string) {
  // Next.js middleware requires an absolute Location URL. Build it from the real Host
  // header (req.url can report "localhost" behind a proxy). Raw response keeps status 301.
  const host = req.headers.get('x-forwarded-host')?.split(',')[0]?.trim() || req.headers.get('host') || req.nextUrl.host;
  const proto = req.headers.get('x-forwarded-proto')?.split(',')[0]?.trim() || req.nextUrl.protocol.replace(':', '') || 'https';
  const location = `${proto}://${host}${dest}`;
  return new NextResponse(null, { status: 301, headers: { Location: location } });
}

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const clean = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;

  if (EXACT[clean]) {
    return moved(req, EXACT[clean]);
  }
  // Date-based WordPress post URLs: /YYYY/MM/DD/slug → /news/slug
  const m = clean.match(/^\/\d{4}\/\d{2}\/\d{2}\/([a-z0-9-]+)$/i);
  if (m) {
    const dest = m[1] === '2550' ? '/news/gvc-constructive-meeting-university-of-ghana' : `/news/${m[1]}`;
    return moved(req, dest);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|assets|uploads|api).*)'],
};
