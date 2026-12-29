export type FieldType = 'text' | 'textarea' | 'select' | 'date' | 'number' | 'checkbox' | 'image' | 'file' | 'email' | 'password';

export interface FieldDef {
  name: string;
  label: string;
  type: FieldType;
  options?: string[];
  help?: string;
  required?: boolean;
  full?: boolean;
  placeholder?: string;
}

export interface ResourceDef {
  key: string;
  table: string;
  label: string;
  singular: string;
  icon: string;
  description: string;
  permission: string;
  viewOnly?: boolean;
  orderBy: string;
  search: string[];
  titleField: string;
  list: { name: string; label: string; type?: 'badge' | 'date' | 'image' }[];
  fields: FieldDef[];
}

const statusField = (options: string[], def = options[options.length - 1]): FieldDef => ({
  name: 'status', label: 'Status', type: 'select', options, help: `Workflow status. Default: ${def}.`, full: false,
});

const TXT = (name: string, label: string, extra: Partial<FieldDef> = {}): FieldDef => ({ name, label, type: 'text', ...extra });
const AREA = (name: string, label: string, extra: Partial<FieldDef> = {}): FieldDef => ({ name, label, type: 'textarea', full: true, ...extra });
const IMG = (name: string, label: string, extra: Partial<FieldDef> = {}): FieldDef => ({ name, label, type: 'image', ...extra });

export const RESOURCES: Record<string, ResourceDef> = {
  programs: {
    key: 'programs', table: 'programs', label: 'Programs', singular: 'Program', icon: 'Layers', permission: 'programs',
    description: 'Thematic programmes and initiatives shown on the website.',
    orderBy: 'position ASC, id DESC', search: ['title', 'summary', 'area'], titleField: 'title',
    list: [
      { name: 'cover', label: '', type: 'image' },
      { name: 'title', label: 'Programme' },
      { name: 'area', label: 'Area' },
      { name: 'status', label: 'Status', type: 'badge' },
    ],
    fields: [
      TXT('title', 'Title', { required: true }),
      TXT('slug', 'URL slug', { help: 'Leave blank to generate from title.' }),
      TXT('area', 'Thematic area'),
      TXT('icon', 'Icon name', { help: 'Lucide icon name, e.g. Leaf, GraduationCap, HeartPulse, Globe2.' }),
      IMG('cover', 'Cover image'),
      AREA('summary', 'Summary', { help: 'Short introduction shown on cards and in search.' }),
      AREA('body', 'Full overview'),
      AREA('objectives', 'Objectives', { help: 'One objective per line.' }),
      AREA('activities', 'Activities', { help: 'One activity per line.' }),
      TXT('beneficiaries', 'Beneficiaries', { full: true }),
      TXT('coverage', 'Geographical coverage', { full: true }),
      AREA('results', 'Results and outcomes'),
      { name: 'status', label: 'Status', type: 'select', options: ['draft', 'published'] },
      { name: 'position', label: 'Display order', type: 'number' },
    ],
  },
  projects: {
    key: 'projects', table: 'projects', label: 'Projects', singular: 'Project', icon: 'FolderKanban', permission: 'projects',
    description: 'Project portfolio with location, status, results and photo gallery.',
    orderBy: 'featured DESC, start_date DESC, id DESC', search: ['name', 'location', 'summary', 'country'], titleField: 'name',
    list: [
      { name: 'cover', label: '', type: 'image' },
      { name: 'name', label: 'Project' },
      { name: 'location', label: 'Location' },
      { name: 'status', label: 'Status', type: 'badge' },
      { name: 'start_date', label: 'Start', type: 'date' },
    ],
    fields: [
      TXT('name', 'Project name', { required: true }),
      TXT('slug', 'URL slug', { help: 'Leave blank to generate from name.' }),
      TXT('country', 'Country'),
      TXT('location', 'Location / region'),
      { name: 'status', label: 'Status', type: 'select', options: ['planned', 'active', 'completed', 'archived'] },
      TXT('program_slug', 'Programme slug', { help: 'Links to a programme, e.g. education-and-youth-empowerment.' }),
      { name: 'start_date', label: 'Start date', type: 'date' },
      { name: 'end_date', label: 'End date (or expected)', type: 'date' },
      IMG('cover', 'Cover image'),
      AREA('summary', 'Short summary'),
      AREA('description', 'Project description'),
      AREA('objectives', 'Objectives', { help: 'One per line.' }),
      AREA('activities', 'Activities', { help: 'One per line.' }),
      TXT('beneficiaries', 'Beneficiaries', { full: true }),
      AREA('outcomes', 'Outcomes'),
      TXT('partners', 'Partners', { full: true }),
      AREA('indicators', 'Impact indicators', { help: 'One per line.' }),
      AREA('gallery', 'Gallery image paths', { help: 'One image path per line. Use the Media Library to copy paths.' }),
      { name: 'featured', label: 'Feature on homepage', type: 'checkbox' },
    ],
  },
  posts: {
    key: 'posts', table: 'posts', label: 'News', singular: 'Article', icon: 'Newspaper', permission: 'posts',
    description: 'News, articles, press releases and announcements.',
    orderBy: 'published_at DESC, id DESC', search: ['title', 'excerpt', 'content', 'category'], titleField: 'title',
    list: [
      { name: 'cover', label: '', type: 'image' },
      { name: 'title', label: 'Title' },
      { name: 'category', label: 'Category' },
      { name: 'status', label: 'Status', type: 'badge' },
      { name: 'published_at', label: 'Published', type: 'date' },
    ],
    fields: [
      TXT('title', 'Title', { required: true }),
      TXT('slug', 'URL slug', { help: 'Leave blank to generate from title.' }),
      { name: 'category', label: 'Category', type: 'select', options: ['News', 'Stories', 'Announcement', 'Press release', 'Event', 'Article'] },
      AREA('excerpt', 'Excerpt', { help: 'Short summary for cards and search results.' }),
      IMG('cover', 'Cover image'),
      AREA('content', 'Content', { help: 'Use simple HTML tags: <p>, <h2>, <ul>, <li>, <strong>, <a href="...">.' }),
      TXT('tags', 'Tags', { help: 'Comma separated.' }),
      AREA('seo_title', 'SEO title'),
      AREA('seo_description', 'SEO description'),
      { name: 'status', label: 'Status', type: 'select', options: ['draft', 'review', 'approved', 'scheduled', 'published', 'archived'] },
      { name: 'published_at', label: 'Publish date', type: 'date' },
      TXT('author', 'Author'),
    ],
  },
  leadership: {
    key: 'leadership', table: 'leadership', label: 'Leadership', singular: 'Leader', icon: 'Users', permission: 'leadership',
    description: 'Leadership and governance profiles.',
    orderBy: 'position_order ASC, id ASC', search: ['name', 'position', 'bio'], titleField: 'name',
    list: [
      { name: 'photo', label: '', type: 'image' },
      { name: 'name', label: 'Name' },
      { name: 'position', label: 'Position' },
      { name: 'status', label: 'Status', type: 'badge' },
    ],
    fields: [
      TXT('name', 'Full name', { required: true }),
      TXT('position', 'Official position', { required: true }),
      IMG('photo', 'Photograph'),
      TXT('email', 'Email (optional)', { type: 'email' }),
      AREA('bio', 'Biography', { help: 'Separate paragraphs with a blank line.' }),
      { name: 'position_order', label: 'Display order', type: 'number' },
      { name: 'status', label: 'Status', type: 'select', options: ['draft', 'published'] },
    ],
  },
  events: {
    key: 'events', table: 'events', label: 'Events', singular: 'Event', icon: 'CalendarDays', permission: 'events',
    description: 'Organisational events and activities.',
    orderBy: 'event_date DESC, id DESC', search: ['title', 'location', 'description'], titleField: 'title',
    list: [
      { name: 'cover', label: '', type: 'image' },
      { name: 'title', label: 'Event' },
      { name: 'event_date', label: 'Date', type: 'date' },
      { name: 'location', label: 'Location' },
      { name: 'status', label: 'Status', type: 'badge' },
    ],
    fields: [
      TXT('title', 'Event title', { required: true }),
      TXT('slug', 'URL slug'),
      { name: 'event_date', label: 'Event date', type: 'date' },
      TXT('location', 'Location'),
      IMG('cover', 'Cover image'),
      AREA('description', 'Description'),
      { name: 'status', label: 'Status', type: 'select', options: ['draft', 'published'] },
    ],
  },
  publications: {
    key: 'publications', table: 'publications', label: 'Publications', singular: 'Publication', icon: 'FileText', permission: 'publications',
    description: 'Reports, research, proposals and downloadable documents.',
    orderBy: 'published_at DESC, id DESC', search: ['title', 'description', 'type'], titleField: 'title',
    list: [
      { name: 'cover', label: '', type: 'image' },
      { name: 'title', label: 'Title' },
      { name: 'type', label: 'Type' },
      { name: 'published_at', label: 'Date', type: 'date' },
      { name: 'status', label: 'Status', type: 'badge' },
    ],
    fields: [
      TXT('title', 'Title', { required: true }),
      TXT('type', 'Document type', { placeholder: 'Report, Research, Proposal, Brief…' }),
      { name: 'published_at', label: 'Publication date', type: 'date' },
      IMG('cover', 'Cover image'),
      TXT('file_url', 'File URL or path', { help: 'Upload a PDF in the Media Library and paste its path, e.g. /assets/publications/agomeda-ict-project-proposal.pdf', full: true }),
      AREA('description', 'Description'),
      { name: 'status', label: 'Status', type: 'select', options: ['draft', 'published'] },
    ],
  },
  stories: {
    key: 'stories', table: 'stories', label: 'Impact Stories', singular: 'Story', icon: 'BookHeart', permission: 'stories',
    description: 'Community stories, volunteer stories and project outcomes.',
    orderBy: 'published_at DESC, id DESC', search: ['title', 'body', 'location', 'kind'], titleField: 'title',
    list: [
      { name: 'cover', label: '', type: 'image' },
      { name: 'title', label: 'Story' },
      { name: 'kind', label: 'Type' },
      { name: 'location', label: 'Location' },
      { name: 'status', label: 'Status', type: 'badge' },
    ],
    fields: [
      TXT('title', 'Title', { required: true }),
      TXT('slug', 'URL slug'),
      { name: 'kind', label: 'Story type', type: 'select', options: ['Community story', 'Volunteer story', 'Programme story', 'Photo essay', 'Beneficiary testimonial'] },
      TXT('person', 'Person (optional)'),
      TXT('role', 'Role (optional)'),
      TXT('location', 'Location'),
      IMG('cover', 'Cover image'),
      TXT('quote', 'Pull quote (optional)', { full: true }),
      AREA('body', 'Story', { help: 'Separate paragraphs with a blank line.' }),
      TXT('related_post', 'Related news slug (optional)', { full: true }),
      { name: 'published_at', label: 'Date', type: 'date' },
      { name: 'status', label: 'Status', type: 'select', options: ['draft', 'published'] },
    ],
  },
  partners: {
    key: 'partners', table: 'partners', label: 'Partnerships', singular: 'Partner', icon: 'Handshake', permission: 'partners',
    description: 'Institutional, development and community partner profiles.',
    orderBy: 'position_order ASC, id ASC', search: ['name', 'type', 'description'], titleField: 'name',
    list: [
      { name: 'name', label: 'Partner' },
      { name: 'type', label: 'Type' },
      { name: 'status', label: 'Status', type: 'badge' },
    ],
    fields: [
      TXT('name', 'Partner name', { required: true }),
      TXT('type', 'Partner type', { placeholder: 'Institutional, Development, Academic, Media…' }),
      IMG('logo', 'Logo (optional)'),
      TXT('website', 'Website'),
      AREA('description', 'Description'),
      { name: 'position_order', label: 'Display order', type: 'number' },
      { name: 'status', label: 'Status', type: 'select', options: ['draft', 'published'] },
    ],
  },
  testimonials: {
    key: 'testimonials', table: 'testimonials', label: 'Testimonials', singular: 'Testimonial', icon: 'Quote', permission: 'testimonials',
    description: 'Approved testimonials from volunteers, partners and beneficiaries.',
    orderBy: 'id DESC', search: ['name', 'role', 'quote'], titleField: 'name',
    list: [
      { name: 'name', label: 'Name' },
      { name: 'role', label: 'Role' },
      { name: 'quote', label: 'Quote' },
    ],
    fields: [
      TXT('name', 'Name', { required: true }),
      TXT('role', 'Role / organisation'),
      IMG('photo', 'Photo (optional)'),
      AREA('quote', 'Quote', { required: true }),
      { name: 'approved', label: 'Approved for publication', type: 'checkbox', help: 'Only approved testimonials appear on the website.' },
    ],
  },
  opportunities: {
    key: 'opportunities', table: 'opportunities', label: 'Opportunities', singular: 'Opportunity', icon: 'Briefcase', permission: 'opportunities',
    description: 'Volunteer opportunities shown on the volunteer page.',
    orderBy: 'position_order ASC, id ASC', search: ['title', 'location', 'description'], titleField: 'title',
    list: [
      { name: 'title', label: 'Opportunity' },
      { name: 'location', label: 'Location' },
      { name: 'mode', label: 'Mode' },
    ],
    fields: [
      TXT('title', 'Title', { required: true }),
      TXT('location', 'Location'),
      TXT('mode', 'Mode', { placeholder: 'On-site, remote or hybrid' }),
      TXT('commitment', 'Commitment'),
      AREA('description', 'Description'),
      TXT('skills', 'Skills sought', { full: true }),
      { name: 'position_order', label: 'Display order', type: 'number' },
      { name: 'active', label: 'Active', type: 'checkbox' },
    ],
  },
  volunteers: {
    key: 'volunteers', table: 'volunteer_applications', label: 'Volunteer Applications', singular: 'Application', icon: 'UserCheck', permission: 'volunteers',
    description: 'Volunteer applications submitted through the website.',
    viewOnly: true, orderBy: 'created_at DESC', search: ['full_name', 'email', 'country', 'area_of_interest', 'skills'], titleField: 'full_name',
    list: [
      { name: 'full_name', label: 'Applicant' },
      { name: 'email', label: 'Email' },
      { name: 'country', label: 'Country' },
      { name: 'area_of_interest', label: 'Area' },
      { name: 'status', label: 'Status', type: 'badge' },
      { name: 'created_at', label: 'Received', type: 'date' },
    ],
    fields: [
      { name: 'status', label: 'Application status', type: 'select', options: ['new', 'reviewed', 'shortlisted', 'accepted', 'declined'], full: true },
      TXT('full_name', 'Full name'), TXT('email', 'Email'), TXT('phone', 'Telephone'), TXT('country', 'Country'),
      TXT('area_of_interest', 'Area of interest', { full: true }), TXT('availability', 'Availability', { full: true }),
      AREA('skills', 'Skills and qualifications'), AREA('experience', 'Volunteer experience'), AREA('motivation', 'Motivation statement'),
      TXT('cv_file', 'CV file', { full: true }),
    ],
  },
  inquiries: {
    key: 'inquiries', table: 'partnership_inquiries', label: 'Partnership Inquiries', singular: 'Inquiry', icon: 'MessagesSquare', permission: 'inquiries',
    description: 'Partnership inquiries submitted through the website.',
    viewOnly: true, orderBy: 'created_at DESC', search: ['organisation', 'contact_name', 'email', 'message'], titleField: 'organisation',
    list: [
      { name: 'organisation', label: 'Organisation' },
      { name: 'contact_name', label: 'Contact' },
      { name: 'partner_type', label: 'Type' },
      { name: 'status', label: 'Status', type: 'badge' },
      { name: 'created_at', label: 'Received', type: 'date' },
    ],
    fields: [
      { name: 'status', label: 'Status', type: 'select', options: ['new', 'reviewed', 'in_progress', 'completed', 'declined'], full: true },
      TXT('organisation', 'Organisation'), TXT('contact_name', 'Contact name'), TXT('email', 'Email'), TXT('phone', 'Phone'),
      TXT('partner_type', 'Partnership type', { full: true }), AREA('message', 'Message'),
    ],
  },
  messages: {
    key: 'messages', table: 'contact_messages', label: 'Contact Messages', singular: 'Message', icon: 'Mail', permission: 'messages',
    description: 'Messages submitted through the contact form.',
    viewOnly: true, orderBy: 'created_at DESC', search: ['name', 'email', 'subject', 'message', 'department'], titleField: 'name',
    list: [
      { name: 'name', label: 'Name' },
      { name: 'email', label: 'Email' },
      { name: 'department', label: 'Department' },
      { name: 'subject', label: 'Subject' },
      { name: 'status', label: 'Status', type: 'badge' },
      { name: 'created_at', label: 'Received', type: 'date' },
    ],
    fields: [
      { name: 'status', label: 'Status', type: 'select', options: ['new', 'reviewed', 'in_progress', 'completed'], full: true },
      TXT('name', 'Name'), TXT('email', 'Email'), TXT('phone', 'Phone'), TXT('department', 'Department'),
      TXT('subject', 'Subject', { full: true }), AREA('message', 'Message'),
    ],
  },
  subscribers: {
    key: 'subscribers', table: 'subscribers', label: 'Newsletter', singular: 'Subscriber', icon: 'Send', permission: 'subscribers',
    description: 'Newsletter subscribers.',
    viewOnly: true, orderBy: 'created_at DESC', search: ['email', 'status'], titleField: 'email',
    list: [
      { name: 'email', label: 'Email' },
      { name: 'status', label: 'Status', type: 'badge' },
      { name: 'created_at', label: 'Subscribed', type: 'date' },
    ],
    fields: [{ name: 'status', label: 'Status', type: 'select', options: ['subscribed', 'unsubscribed'], full: true }, TXT('email', 'Email')],
  },
  users: {
    key: 'users', table: 'users', label: 'Users & Roles', singular: 'User', icon: 'ShieldCheck', permission: 'users',
    description: 'CMS accounts and role-based permissions.',
    orderBy: 'id ASC', search: ['name', 'email', 'role'], titleField: 'name',
    list: [
      { name: 'name', label: 'Name' },
      { name: 'email', label: 'Email' },
      { name: 'role', label: 'Role' },
    ],
    fields: [
      TXT('name', 'Full name', { required: true }),
      TXT('email', 'Email', { type: 'email', required: true }),
      { name: 'role', label: 'Role', type: 'select', options: ['super_admin', 'website_admin', 'content_manager', 'editor', 'author', 'volunteer_coordinator', 'project_manager', 'communications_officer'] },
      { name: 'password', label: 'Password', type: 'password', help: 'Leave blank when editing to keep the current password. Minimum 10 characters for new users.' },
      { name: 'active', label: 'Account active', type: 'checkbox' },
    ],
  },
};

export const RESOURCE_KEYS = Object.keys(RESOURCES);

export function getResource(key: string): ResourceDef | undefined {
  return RESOURCES[key];
}
