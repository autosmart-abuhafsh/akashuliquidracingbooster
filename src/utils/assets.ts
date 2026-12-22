/**
 * Resolves static asset URLs so they work on both Vercel root ("/")
 * and GitHub Pages subpaths ("/<repo-name>/") when built with base: './'.
 */
export function resolveAssetPath(src: string): string {
  const trimmed = src.trim();
  if (!trimmed) return '';
  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('data:') ||
    trimmed.startsWith('blob:')
  ) {
    return trimmed;
  }
  if (trimmed.startsWith('./')) {
    return trimmed;
  }
  const clean = trimmed.replace(/^\/+/, '');
  return `./${clean}`;
}
