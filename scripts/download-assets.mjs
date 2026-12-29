// Downloads GVC's published media (WordPress uploads) into public/assets,
// organized by category, and records a source manifest.
// Run: node scripts/download-assets.mjs
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const OUT = path.join(ROOT, 'public', 'assets');
const SRC = 'https://globalvolunteerscorps.org/wp-content/uploads/';
const posts = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts/wp-snapshot/posts.json'), 'utf8'));
const media = [
  ...JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts/wp-snapshot/media.json'), 'utf8')),
  ...JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts/wp-snapshot/media2.json'), 'utf8')),
];
const byId = new Map(media.map((m) => [m.id, m]));

/** @type {{src:string,dest:string,category:string,caption:string}[]} */
const items = [];
const add = (srcPath, dest, category, caption = '') => {
  if (!srcPath) return;
  items.push({ src: SRC + srcPath, dest, category, caption });
};

// --- Brand ---
add('2023/05/WhatsApp-Image-2023-05-03-at-10.06.31-PM-e1684199445481.jpeg', 'brand/gvc-logo-original.jpeg', 'brand', 'Global Volunteers Corps logo');
add('2023/05/cropped-WhatsApp-Image-2023-05-03-at-10.06.31-PM-e1684199445481-192x192.jpeg', 'brand/favicon-192.jpeg', 'brand', 'Global Volunteers Corps emblem');

// --- Leadership ---
add('2023/07/stephen.png', 'leadership/stephen-kwaku-darku.jpg', 'leadership', 'Stephen Kwaku Darku, President');
add('2023/07/gr.png', 'leadership/grace-yaa-ackah.jpg', 'leadership', 'Grace Yaa Ackah, Country Director - Ghana');
add('2023/07/IMAGE-2022-08-08-093420-300x300.jpg', 'leadership/eric-appiah.jpg', 'leadership', 'Eric Appiah, Environmental Sustainability and IT Director');
add('2023/11/WhatsApp-Image-2023-10-31-at-5.03.41-PM.jpeg', 'leadership/mayqueen-attatsitsey.jpg', 'leadership', 'Mayqueen Attatsitsey, Project Director');
add('2023/06/WhatsApp-Image-2023-06-21-at-11.06.47-AM-e1688561154163.jpeg', 'leadership/emmanuel-yao-amegavi-sosu.jpg', 'leadership', 'Emmanuel Yao Amegavi Sosu, International Relations Director');

// --- News featured images ---
const newsIds = [2655, 2633, 2586, 2583, 2561, 2558, 2555, 2551, 2548, 2545, 2533, 2527, 2491, 2517, 2509];
const idToCaption = {
  2655: 'Diaspora Volunteerism Initiative graphic with Stephen Kwaku Darku',
  2633: 'NAEFOP launch at the Tang Palace Hotel, Accra',
  2586: 'President meets BuzstopBoys to promote youth volunteerism',
  2583: 'Land reclamation and afforestation event in Ho',
  2561: 'Visit to Weija Leprosarium, Accra',
  2558: 'Visit to Nsawam Prisons with The Church of Pentecost',
  2555: 'Meeting with the Minister of Education',
  2551: 'Meeting with the University of Ghana',
  2548: 'Meeting with the Pro-Vice Chancellor of UEW',
  2545: 'Meeting with the Director General of GBC',
  2533: 'Meeting with the Minister of Youth and Sports',
  2527: 'Meeting with the management of UPSA',
  2491: 'Meeting with the Minister of Information',
  2517: 'MoU signing with the NCCE',
  2509: 'International Youth Day celebration',
};
// map media id to post slug
const postByMedia = new Map(posts.map((p) => [p.featured_media, p.slug]));
for (const id of newsIds) {
  const m = byId.get(id);
  if (!m) continue;
  const rel = m.source_url.split('/uploads/')[1];
  const slug = postByMedia.get(id) || 'post-' + id;
  add(rel, `news/${slug}.jpg`, 'news', idToCaption[id] || m.title?.rendered || 'GVC news image');
}

// --- Medical Outreach Project gallery (Volta Region / Akosombo flood response) ---
const medical = ['IMG_0432','IMG_0549','IMG_0551','IMG_0556','IMG_0558','IMG_0562','IMG_0566','IMG_0574','IMG_0576','IMG_0579','IMG_0584','IMG_0590','IMG_0647','IMG_0649','IMG_0734','IMG_0776','IMG_0780','IMG_0781','IMG_0783','IMG_0787','IMG_0792','IMG_0798','IMG_0842','IMG_0862'];
medical.forEach((n, i) => add(`2023/11/${n}-scaled.jpg`, `projects/medical/medical-outreach-${String(i + 1).padStart(2, '0')}.jpg`, 'projects', 'Medical Outreach Project, Volta Region communities'));

// --- Agomeda ICT / Digital Literacy Drive ---
add('2023/10/WhatsApp-Image-2023-10-23-at-5.31.03-PM.jpeg', 'projects/agomeda/agomeda-ict-01.jpeg', 'projects', 'Digital Literacy Drive outreach, Agomeda');
add('2023/10/WhatsApp-Image-2023-10-23-at-5.31.04-PM-1.jpeg', 'projects/agomeda/agomeda-ict-02.jpeg', 'projects', 'Digital Literacy Drive outreach, Agomeda');
add('2024/02/425311276_791845029652913_2007507791748652954_n-2.jpg', 'projects/agomeda/agomeda-ict-03.jpg', 'projects', 'Community engagement, Greater Accra Region');
add('2024/02/408868910_791845072986242_8855807873753834308_n.jpg', 'projects/agomeda/agomeda-ict-04.jpg', 'projects', 'Community engagement, Greater Accra Region');

// --- Events ---
add('2025/10/DSC_8109-scaled.jpg', 'events/naefop-launch-01.jpg', 'events', 'NAEFOP launch, Tang Palace Hotel, Accra');
add('2025/10/561863645_693149370483511_3452195576288441069_n.jpg', 'events/naefop-launch-02.jpg', 'events', 'NAEFOP launch, Accra');
add('2025/10/565385398_693148663816915_324364252319357528_n.jpg', 'events/naefop-launch-03.jpg', 'events', 'NAEFOP launch, Accra');
add('2026/01/WhatsApp-Image-2026-01-24-at-08.55.55.jpeg', 'events/engagement-president-01.jpeg', 'events', 'GVC President engagement');
add('2026/01/WhatsApp-Image-2026-01-24-at-08.57.26.jpeg', 'events/engagement-chief-justice-01.jpeg', 'events', 'GVC engagement with the Chief Justice');
add('2026/01/WhatsApp-Image-2026-01-24-at-08.55.39-613x1024.jpeg', 'events/engagement-sports-minister-01.jpeg', 'events', 'GVC engagement with the Minister for Sports');

// --- Community / volunteer engagement ---
const community = [
  ['2025/05/476796251_502092036255913_1940590538989382744_n.jpg', 'community/community-engagement-01.jpg'],
  ['2025/05/476798427_502092729589177_1831835057105825190_n.jpg', 'community/community-engagement-02.jpg'],
  ['2025/05/477043406_502090999589350_3007579533096488588_n.jpg', 'community/community-engagement-03.jpg'],
  ['2025/05/478571743_502087322923051_4182427850748863880_n.jpg', 'community/community-engagement-04.jpg'],
  ['2025/05/480147865_505125185952598_7599874854851866813_n.jpg', 'community/community-engagement-05.jpg'],
  ['2025/05/480273420_506132082518575_476776473554256602_n.jpg', 'community/community-engagement-06.jpg'],
  ['2025/05/480285942_506132055851911_886168646438241626_n.jpg', 'community/community-engagement-07.jpg'],
  ['2025/05/480600066_506132159185234_4690759134688905013_n.jpg', 'community/community-engagement-08.jpg'],
  ['2025/05/480626042_506132075851909_8671206667683271992_n.jpg', 'community/community-engagement-09.jpg'],
  ['2025/05/486718303_535505802914536_3026410622698979275_n.jpg', 'community/community-engagement-10.jpg'],
  ['2025/05/495373511_565890299876086_4564985575436647645_n.jpg', 'community/community-engagement-11.jpg'],
  ['2025/05/476836401_502087319589718_3744534575931198581_n.jpg', 'community/community-engagement-12.jpg'],
  ['2025/05/476825864_502086369589813_4569004527203474258_n.jpg', 'community/community-engagement-13.jpg'],
  ['2025/05/476821988_501516246313492_8064274437442156044_n.jpg', 'community/community-engagement-14.jpg'],
  ['2025/05/476350740_501516259646824_7215563281814370101_n.jpg', 'community/community-engagement-15.jpg'],
  ['2025/05/476651449_501516286313488_9024172482922492631_n.jpg', 'community/community-engagement-16.jpg'],
  ['2025/05/477739582_502096372922146_62792103452446455_n.jpg', 'community/community-engagement-17.jpg'],
  ['2025/05/476663053_502096712922112_8255473939618212949_n.jpg', 'community/community-engagement-18.jpg'],
  ['2025/05/476469614_502096746255442_1518217350741475616_n.jpg', 'community/community-engagement-19.jpg'],
  ['2025/05/476817415_502092749589175_5127135386834846006_n.jpg', 'community/community-engagement-20.jpg'],
  ['2025/05/476834997_501525546312562_7250866907862777859_n.jpg', 'community/community-engagement-21.jpg'],
  ['2024/02/428502162_791845132986236_7758710080064029338_n.jpg', 'community/community-engagement-22.jpg'],
  ['2024/02/2024-02-28-20.48.20.jpg', 'community/community-engagement-23.jpg'],
  ['2024/02/2024-02-28-20.48.25.jpg', 'community/community-engagement-24.jpg'],
  ['2024/02/2024-02-28-20.48.30.jpg', 'community/community-engagement-25.jpg'],
  ['2024/02/2024-02-28-20.48.36.jpg', 'community/community-engagement-26.jpg'],
  ['2024/02/2024-02-28-20.48.42.jpg', 'community/community-engagement-27.jpg'],
  ['2023/08/IMG_6171-scaled.jpg', 'community/community-engagement-28.jpg'],
];
community.forEach(([rel, dest]) => add(rel, dest, 'community', 'GVC volunteers and community engagement'));

// --- Hero / backgrounds ---
add('2023/11/IMG_9956-scaled.jpg', 'backgrounds/hero-volunteers.jpg', 'backgrounds', 'GVC volunteers on the ground');
add('2023/11/IMG_0636-scaled.jpg', 'backgrounds/hero-community.jpg', 'backgrounds', 'GVC volunteers with community members');
add('2023/11/IMG_0650-scaled.jpg', 'backgrounds/hero-outreach.jpg', 'backgrounds', 'GVC outreach in the Volta Region');
add('2023/11/IMG_0574-scaled.jpg', 'backgrounds/hero-listen.jpg', 'backgrounds', 'GVC team listening to community members');
add('2023/11/IMG_0556-scaled.jpg', 'backgrounds/hero-medical.jpg', 'backgrounds', 'Medical outreach with residents');
add('2023/11/IMG_0432-scaled.jpg', 'backgrounds/hero-field.jpg', 'backgrounds', 'GVC field work in the Volta Region');

const manifest = [];
let ok = 0, fail = 0;
const seen = new Set();

async function download(item) {
  const destPath = path.join(OUT, item.dest);
  fs.mkdirSync(path.dirname(destPath), { recursive: true });
  if (!fs.existsSync(destPath) || fs.statSync(destPath).size < 1000) {
    try {
      const res = await fetch(item.src, { headers: { 'User-Agent': 'Mozilla/5.0 (GVC migration)' }, redirect: 'follow' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const buf = Buffer.from(await res.arrayBuffer());
      fs.writeFileSync(destPath, buf);
    } catch (e) {
      fail++;
      console.error('FAIL', item.dest, e.message);
      return;
    }
  }
  ok++;
  const size = fs.statSync(destPath).size;
  const m = media.find((x) => x.source_url.endsWith(item.src.split('/uploads/')[1]));
  manifest.push({
    file: '/assets/' + item.dest,
    category: item.category,
    caption: item.caption,
    sourceUrl: item.src,
    bytes: size,
    width: m?.media_details?.width ?? null,
    height: m?.media_details?.height ?? null,
  });
}

const queue = items.filter((it) => { if (seen.has(it.dest)) return false; seen.add(it.dest); return true; });
let i = 0;
async function worker() { while (i < queue.length) { const it = queue[i++]; await download(it); } }
await Promise.all(Array.from({ length: 6 }, worker));
manifest.sort((a, b) => a.file.localeCompare(b.file));
fs.writeFileSync(path.join(OUT, 'manifest.json'), JSON.stringify(manifest, null, 2));
console.log(`Downloaded ${ok} assets, ${fail} failed. Manifest: ${manifest.length} entries.`);
