import { useState } from 'react';
import { buildSocialShareUrls, buildTriviaShareText } from '../lib/trivia-share';

export default function TriviaResultPage({ score, total, onRestart }) {
  const [shareFeedback, setShareFeedback] = useState('');
  const percentage = total > 0 ? Math.round((score / total) * 100) : 0;
  const message = percentage >= 80
    ? 'Você tem o samba no pé e na memória!'
    : 'Que tal ouvir mais um samba e tentar de novo?';
  const shareUrl = typeof window !== 'undefined' ? window.location.href : '';
  const shareText = buildTriviaShareText({ score, total, url: shareUrl });
  const shareUrls = buildSocialShareUrls(shareText);

  const shareToInstagram = async () => {
    setShareFeedback('');

    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: 'Meu resultado no Desafio do Samba', text: shareText });
        return;
      } catch (error) {
        if (error?.name === 'AbortError') return;
      }
    }

    try {
      if (!navigator.clipboard?.writeText) throw new Error('Área de transferência indisponível');
      await navigator.clipboard.writeText(shareText);
      setShareFeedback('Resultado copiado. Cole o texto no Instagram para compartilhar.');
    } catch {
      setShareFeedback(`Copie e cole no Instagram: ${shareText}`);
    }
  };

  return (
    <main className="trivia-page">
      <section className="result-card">
        <span className="result-card__icon">♫</span>
        <p className="eyebrow">Resultado final</p>
        <h1>{message}</h1>
        <div className="result-card__score"><strong>{score}</strong><span>/ {total}</span></div>
        <p>Você acertou {percentage}% das perguntas.</p>
        <div className="result-share" aria-label="Compartilhar resultado">
          <span className="result-share__label">Compartilhe seu resultado</span>
          <a className="button button--ghost" href={shareUrls.whatsapp} target="_blank" rel="noopener noreferrer">WhatsApp</a>
          <a className="button button--ghost" href={shareUrls.twitter} target="_blank" rel="noopener noreferrer">Twitter / X</a>
          <button type="button" className="button button--ghost" onClick={shareToInstagram}>Instagram</button>
        </div>
        {shareFeedback && <p className="result-share__feedback" role="status" aria-live="polite">{shareFeedback}</p>}
        <button type="button" className="button button--primary" onClick={onRestart}>Jogar novamente <span>↻</span></button>
      </section>
    </main>
  );
}
