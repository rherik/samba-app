export function buildTriviaShareText({ score, total, url }) {
  const safeTotal = Number.isFinite(total) && total > 0 ? total : 0;
  const safeScore = Number.isFinite(score) ? Math.max(0, Math.min(score, safeTotal)) : 0;
  const percentage = safeTotal ? Math.round((safeScore / safeTotal) * 100) : 0;
  const resultUrl = typeof url === 'string' ? url.trim() : '';
  const message = `Fiz ${safeScore} de ${safeTotal} pontos (${percentage}%) no Desafio do Samba! Você consegue fazer melhor?`;

  return resultUrl ? `${message} ${resultUrl}` : message;
}

export function buildSocialShareUrls(text) {
  const encodedText = encodeURIComponent(text);
  return {
    whatsapp: `https://wa.me/?text=${encodedText}`,
    twitter: `https://twitter.com/intent/tweet?text=${encodedText}`,
  };
}
