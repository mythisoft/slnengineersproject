export const DEFAULT_NAV_LINKS = [
  { id: 'home', name: 'Overview', path: '/', isActive: true, order: 1 },
  { id: 'about', name: 'Our Heritage', path: '/about', isActive: true, order: 2 },
  { id: 'services', name: 'Expertise', path: '/services', isActive: true, order: 3 },
  { id: 'projects', name: 'Success Stories', path: '/projects', isActive: true, order: 4 },
  { id: 'reviews', name: 'Client Trust', path: '/reviews', isActive: true, order: 5 },
  { id: 'contact', name: 'Consultation', path: '/contact', isActive: true, order: 6 },
];

export const DEFAULT_NAVBAR_CONFIG = {
  links: DEFAULT_NAV_LINKS,
  topAnnouncement: {
    lineageBadge: 'Restoration for Three Generations',
    complianceText: 'ISO & Indian Standard Compliant',
  },
  headerCtas: {
    primaryText: 'Book Inspection',
    primaryLink: '/contact#inspection-form',
    whatsappText: 'WhatsApp Us',
  },
};

// Public routes present in App.jsx
export const VALID_PUBLIC_BASE_PATHS = new Set([
  '/',
  '/about',
  '/services',
  '/projects',
  '/reviews',
  '/review',
  '/scan-review',
  '/contact',
  '/privacy-policy',
  '/terms-of-service',
]);

export function isValidPublicPagePath(path, isExternal = false) {
  if (!path || typeof path !== 'string') return false;
  const trimmed = path.trim();
  if (!trimmed) return false;
  if (isExternal || /^https?:\/\//i.test(trimmed)) return true;
  if (!trimmed.startsWith('/')) return false;

  const basePath = trimmed.split('#')[0].split('?')[0].replace(/\/+$/, '') || '/';
  if (VALID_PUBLIC_BASE_PATHS.has(basePath)) return true;
  if (basePath.startsWith('/projects/') || basePath.startsWith('/scan-review/')) return true;
  return false;
}

export function getOrderedNavbarLinks(navbarConfig) {
  const rawLinks =
    Array.isArray(navbarConfig?.links) && navbarConfig.links.length > 0
      ? navbarConfig.links
      : DEFAULT_NAV_LINKS;

  return rawLinks
    .map((link, idx) => ({ link, idx }))
    .filter(({ link }) => link && link.isActive !== false && link.name && link.path)
    .sort((a, b) => {
      const orderA = typeof a.link.order === 'number' ? a.link.order : a.idx + 1;
      const orderB = typeof b.link.order === 'number' ? b.link.order : b.idx + 1;
      if (orderA !== orderB) return orderA - orderB;
      return a.idx - b.idx;
    })
    .map(({ link }) => link);
}

export function getFooterQuickLinks(navbarConfig) {
  return getOrderedNavbarLinks(navbarConfig).filter((link) =>
    isValidPublicPagePath(link.path, link.isExternal)
  );
}

// Common navigation path presets for easy 1-click selection in Admin
export const NAV_PATH_PRESETS = [
  { label: 'Homepage (Overview)', path: '/' },
  { label: 'About Us (Our Heritage)', path: '/about' },
  { label: 'Services Catalog (Expertise)', path: '/services' },
  { label: 'Projects & Case Studies (Success Stories)', path: '/projects' },
  { label: 'Customer Reviews (Client Trust)', path: '/reviews' },
  { label: 'Contact & Diagnostic Inspection (Consultation)', path: '/contact' },
  { label: 'Site Inspection Form Anchor', path: '/contact#inspection-form' },
  { label: 'Privacy Policy', path: '/privacy-policy' },
  { label: 'Terms of Service', path: '/terms-of-service' },
];
