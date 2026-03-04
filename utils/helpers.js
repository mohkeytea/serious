// ─── Currency Formatter ──────────────────────────────────────────────────────
export const formatPrice = (amount, currency = 'KES') => {
  return new Intl.NumberFormat('en-KE', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
  }).format(amount);
};

// ─── WhatsApp Order Message ──────────────────────────────────────────────────
export const buildWhatsAppOrderMessage = (items, total, customerName) => {
  const lines = items.map(
    (i) => `• ${i.name} (${i.size}) x${i.quantity} — ${formatPrice(i.price * i.quantity)}`
  );
  return encodeURIComponent(
    `Hi SERIUS Denim! 👖\n\nI'd like to order:\n${lines.join('\n')}\n\n` +
      `*Total: ${formatPrice(total)}*\n\nName: ${customerName || 'Customer'}\n\nPlease confirm availability.`
  );
};

// ─── WhatsApp URL ────────────────────────────────────────────────────────────
export const getWhatsAppUrl = (phone, message) =>
  `https://wa.me/${phone}?text=${message}`;

// ─── Social Share URLs ────────────────────────────────────────────────────────
export const getSocialShareUrls = (product, baseUrl) => {
  const url = encodeURIComponent(`${baseUrl}/products/${product.id}`);
  const text = encodeURIComponent(`Check out ${product.name} on SERIUS Denim! 🔥`);

  return {
    whatsapp: `https://wa.me/?text=${text}%20${url}`,
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${url}`,
    twitter: `https://twitter.com/intent/tweet?text=${text}&url=${url}`,
    instagram: `https://www.instagram.com/`, // IG doesn't support direct share links
    tiktok: `https://www.tiktok.com/`, // TikTok same
  };
};

// ─── Date Formatter ──────────────────────────────────────────────────────────
export const formatDate = (timestamp) => {
  if (!timestamp) return '—';
  const date = timestamp?.toDate ? timestamp.toDate() : new Date(timestamp);
  return new Intl.DateTimeFormat('en-KE', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
};

// ─── Status Colors ────────────────────────────────────────────────────────────
export const STATUS_COLORS = {
  pending: 'bg-amber-500/20 text-amber-400',
  confirmed: 'bg-blue-500/20 text-blue-400',
  processing: 'bg-purple-500/20 text-purple-400',
  shipped: 'bg-cyan-500/20 text-cyan-400',
  delivered: 'bg-emerald-500/20 text-emerald-400',
  cancelled: 'bg-red-500/20 text-red-400',
};

// ─── Truncate ─────────────────────────────────────────────────────────────────
export const truncate = (str, n = 60) =>
  str?.length > n ? str.slice(0, n) + '…' : str;

// ─── Generate SKU ────────────────────────────────────────────────────────────
export const generateSKU = (name) =>
  `SER-${name.toUpperCase().replace(/\s+/g, '-').slice(0, 8)}-${Date.now().toString().slice(-4)}`;