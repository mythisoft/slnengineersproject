export const DEFAULT_LOGO_TYPOGRAPHY = {
  logoNameFontSize: 18,
  logoNameLine2FontSize: 18,
  logoNameFontFamily: 'Space Grotesk',
  logoNameFontStyle: 'normal',
  logoNameFontWeight: '900',
};

export const LOGO_FONT_FAMILIES = [
  {
    label: 'Space Grotesk',
    value: 'Space Grotesk',
    css: "'Space Grotesk', -apple-system, BlinkMacSystemFont, sans-serif",
    tag: 'Default Modern',
  },
  {
    label: 'Plus Jakarta Sans',
    value: 'Plus Jakarta Sans',
    css: "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif",
    tag: 'Clean Sans',
  },
  {
    label: 'Montserrat',
    value: 'Montserrat',
    css: "'Montserrat', -apple-system, BlinkMacSystemFont, sans-serif",
    tag: 'Architectural',
  },
  {
    label: 'Poppins',
    value: 'Poppins',
    css: "'Poppins', -apple-system, BlinkMacSystemFont, sans-serif",
    tag: 'Geometric',
  },
  {
    label: 'Oswald',
    value: 'Oswald',
    css: "'Oswald', -apple-system, BlinkMacSystemFont, sans-serif",
    tag: 'Tall Condensed',
  },
  {
    label: 'Playfair Display',
    value: 'Playfair Display',
    css: "'Playfair Display', Georgia, serif",
    tag: 'Heritage Serif',
  },
  {
    label: 'Roboto Slab',
    value: 'Roboto Slab',
    css: "'Roboto Slab', Georgia, serif",
    tag: 'Engineering Slab',
  },
  {
    label: 'Cinzel',
    value: 'Cinzel',
    css: "'Cinzel', Georgia, serif",
    tag: 'Prestige Classic',
  },
];

export const LOGO_FONT_WEIGHTS = [
  { label: 'SemiBold (600)', value: '600' },
  { label: 'Bold (700)', value: '700' },
  { label: 'ExtraBold (800)', value: '800' },
  { label: 'Black (900)', value: '900' },
];

export const LOGO_FONT_STYLES = [
  { label: 'Normal', value: 'normal' },
  { label: 'Italic', value: 'italic' },
];

export const LOGO_SIZE_PRESETS = [
  { label: 'Compact', line1: 15, line2: 15 },
  { label: 'Default', line1: 18, line2: 18 },
  { label: 'Large', line1: 22, line2: 22 },
  { label: 'Extra Large', line1: 26, line2: 26 },
];

export function resolveLogoFontFamilyCss(fontFamilyName) {
  const match = LOGO_FONT_FAMILIES.find(
    (f) => f.value.toLowerCase() === String(fontFamilyName || '').toLowerCase()
  );
  if (match) return match.css;
  if (fontFamilyName && typeof fontFamilyName === 'string') {
    return `'${fontFamilyName}', 'Space Grotesk', sans-serif`;
  }
  return LOGO_FONT_FAMILIES[0].css;
}

export function getLogoNameStyles(settings, { responsive = true, scale = 1 } = {}) {
  const color = settings?.logoNameColor || '#029746';
  const rawSize1 = Number(settings?.logoNameFontSize) || DEFAULT_LOGO_TYPOGRAPHY.logoNameFontSize;
  const rawSize2 = Number(settings?.logoNameLine2FontSize) || DEFAULT_LOGO_TYPOGRAPHY.logoNameLine2FontSize;

  const size1 = Math.min(34, Math.max(12, Math.round(rawSize1 * scale)));
  const size2 = Math.min(20, Math.max(8, Math.round(rawSize2 * scale)));

  const fontFamily = resolveLogoFontFamilyCss(
    settings?.logoNameFontFamily || DEFAULT_LOGO_TYPOGRAPHY.logoNameFontFamily
  );
  const fontStyle = settings?.logoNameFontStyle === 'italic' ? 'italic' : 'normal';
  const fontWeight = String(settings?.logoNameFontWeight || DEFAULT_LOGO_TYPOGRAPHY.logoNameFontWeight);

  const fontSize1 = responsive
    ? `clamp(${Math.max(13, Math.round(size1 * 0.82))}px, 2vw, ${size1}px)`
    : `${size1}px`;
  const fontSize2 = responsive
    ? `clamp(${Math.max(11, Math.round(size2 * 0.82))}px, 1.8vw, ${size2}px)`
    : `${size2}px`;

  return {
    line1Style: {
      color,
      fontFamily,
      fontStyle,
      fontWeight,
      fontSize: fontSize1,
      letterSpacing: '0.04em',
    },
    line2Style: {
      color,
      fontFamily,
      fontStyle,
      fontWeight,
      fontSize: fontSize2,
      letterSpacing: '0.04em',
    },
  };
}
