const CODE_LIKE_PAREN_CONTENT = /^[A-Z0-9-]{6,}$/;

function isCodeLikeParenContent(content: string): boolean {
  if (!CODE_LIKE_PAREN_CONTENT.test(content)) return false;
  const hasDigit = /\d/.test(content);
  const hasUpper = /[A-Z]/.test(content);
  return hasDigit && hasUpper;
}

export function cleanProductName(name: string): string {
  return name
    .replace(/\(([^()]+)\)/g, (full, content: string) => {
      const trimmed = content.trim();
      return isCodeLikeParenContent(trimmed) ? ' ' : full;
    })
    .replace(/\s+/g, ' ')
    .trim();
}
