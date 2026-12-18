/**
 * Lightweight safe HTML sanitizer for untrusted movie synopsis content.
 * Strips dangerous tags (<script>, <iframe>, <object>, <embed>, <style>, <svg>, <form>, etc.),
 * inline event handlers (on*), and javascript:/vbscript:/data: URLs.
 */
export function sanitizeHtml(input?: string): string {
  if (!input) return '';

  let output = input;

  // Remove dangerous elements along with their content
  output = output.replace(
    /<\s*(script|style|iframe|object|embed|applet|noembed|noframes|noscript|svg|math|form|textarea|button|select|meta|link|base)[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi,
    ''
  );

  // Remove self-closing or unclosed dangerous tags
  output = output.replace(
    /<\s*(script|style|iframe|object|embed|applet|noembed|noframes|noscript|svg|math|form|input|textarea|button|select|meta|link|base)[^>]*\/?>/gi,
    ''
  );

  // Strip HTML comments
  output = output.replace(/<!--[\s\S]*?-->/g, '');

  // Strip inline event handler attributes (on*="...", on*='...', on*=...)
  output = output.replace(/\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '');

  // Strip style attributes to prevent CSS injection
  output = output.replace(/\s+style\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '');

  // Strip javascript:, vbscript:, data: URIs from href/src/xlink:href/action/formaction
  output = output.replace(
    /(\s+(?:href|src|xlink:href|action|formaction)\s*=\s*)(?:"\s*(?:javascript|vbscript|data)\s*:[^"]*"|'\s*(?:javascript|vbscript|data)\s*:[^']*'|\s*(?:javascript|vbscript|data)\s*:[^\s>]+)/gi,
    '$1"#"'
  );

  return output.trim();
}
