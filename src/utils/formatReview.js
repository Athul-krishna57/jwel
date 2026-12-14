// Lightweight markdown-style formatting for customer review comments.
// Supports **bold**, *italic*, [links](url) and line breaks.
export function formatReview(text) {
  if (!text) return '';
  return text
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/\[(.+?)\]\((.+?)\)/g, '<a href="$2" target="_blank">$1</a>')
    .replace(/\n/g, '<br/>');
}

export function buildShareLink(productId, token) {
  return `${window.location.origin}/product/${productId}?ref=share&session=${token}`;
}
