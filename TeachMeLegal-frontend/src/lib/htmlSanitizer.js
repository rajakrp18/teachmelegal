/**
 * Defense-in-depth sanitizer for editorial HTML blog articles.
 * Removes executable script/embed tags, inline DOM event handlers, and unsafe URI schemes
 * while preserving clean tables, formatting, badges, and imagery.
 */
export function sanitizeRichHtml(rawHtml = '') {
  if (!rawHtml || typeof rawHtml !== 'string') return '';

  return rawHtml
    // Remove executable / active embed tags
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?>[\s\S]*?<\/style>/gi, '')
    .replace(/<(iframe|object|embed|applet|form|meta|link|base)\b[^>]*>([\s\S]*?<\/\1>)?/gi, '')
    // Remove inline event handlers (onclick=, onerror=, onload=, etc.)
    .replace(/\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    // Neutralize javascript:/vbscript:/data:text/html URLs in href/src
    .replace(/\b(href|src)\s*=\s*(["'])\s*(?:javascript:|vbscript:|data:text\/html)[^"']*\2/gi, '$1="#"');
}
