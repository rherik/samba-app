export function buildTriviaShareCardModel({ score, total, url }) {
  const safeTotal = Number.isFinite(total) && total > 0 ? total : 0;
  const safeScore = Number.isFinite(score) ? Math.max(0, Math.min(score, safeTotal)) : 0;
  const percentage = safeTotal ? Math.round((safeScore / safeTotal) * 100) : 0;
  let linkLabel = 'rherik.github.io/samba-app';

  try {
    const parsedUrl = url ? new URL(url) : null;
    if (parsedUrl && !/^(localhost|.*\.localhost|127\..*|0\.0\.0\.0)$/.test(parsedUrl.hostname)) {
      const basePath = parsedUrl.pathname.split('/').filter(Boolean)[0];
      linkLabel = `${parsedUrl.host}${basePath ? `/${basePath}` : ''}`;
    }
  } catch {
    // Keep the public app address for empty or malformed URLs.
  }

  return {
    score: safeScore,
    total: safeTotal,
    percentage,
    url: typeof url === 'string' ? url.trim() : '',
    linkLabel,
    headline: percentage >= 80
      ? 'Você tem o samba no pé e na memória!'
      : 'Que tal ouvir mais um samba e tentar de novo?',
    callToAction: 'E aí, consegue fazer melhor?',
  };
}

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
