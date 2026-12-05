// Simple Icons slug for a CMS stack item; `home.icons` in the CMS overrides names that do not follow the pattern.
export const iconSlug = (name: string, overrides: Record<string, string> = {}) =>
  overrides[name] ?? name.toLowerCase().replaceAll('+', 'plus').replaceAll('.', 'dot').replace(/[^a-z0-9]/g, '');
