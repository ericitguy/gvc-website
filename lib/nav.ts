export interface NavChild { label: string; href: string; desc?: string }
export interface NavItem { label: string; href: string; children?: NavChild[] }

export const DEFAULT_NAV: NavItem[] = [
  {
    label: 'About', href: '/about',
    children: [
      { label: 'About Us', href: '/about', desc: 'Who we are and what we do' },
      { label: 'Our History', href: '/about/history', desc: 'Milestones since 2023' },
      { label: 'Mission & Vision', href: '/about/mission-vision', desc: 'Our purpose and direction' },
      { label: 'Our Values', href: '/about/values', desc: 'The principles that guide us' },
      { label: 'Our Approach', href: '/about/approach', desc: 'How we design projects' },
      { label: 'Leadership', href: '/leadership', desc: 'Our executive team' },
      { label: 'Structure', href: '/about/structure', desc: 'Roles and governance' },
      { label: 'Global Presence', href: '/about/global-presence', desc: 'Where we work' },
    ],
  },
  {
    label: 'Our Work', href: '/programs',
    children: [
      { label: 'All Programmes', href: '/programs', desc: 'Our focus areas' },
      { label: 'Projects', href: '/projects', desc: 'Project portfolio' },
      { label: 'Impact Stories', href: '/impact', desc: 'Stories from the field' },
    ],
  },
  { label: 'Our Impact', href: '/impact' },
  {
    label: 'Get Involved', href: '/get-involved',
    children: [
      { label: 'Ways to participate', href: '/get-involved', desc: 'Volunteer, partner or support' },
      { label: 'Volunteer', href: '/volunteer', desc: 'Opportunities and application' },
      { label: 'Partnerships', href: '/partnerships', desc: 'Partner with GVC' },
      { label: 'Support our work', href: '/support', desc: 'Give or contribute in kind' },
    ],
  },
  {
    label: 'Resources', href: '/publications',
    children: [
      { label: 'Publications', href: '/publications', desc: 'Reports and proposals' },
      { label: 'Events', href: '/events', desc: 'Activities and convenings' },
      { label: 'Newsroom', href: '/news', desc: 'News and announcements' },
    ],
  },
  { label: 'News', href: '/news' },
  { label: 'Contact', href: '/contact' },
];
