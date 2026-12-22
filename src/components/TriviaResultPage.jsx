import { useEffect, useState } from 'react';
import { buildSocialShareUrls, buildTriviaShareCardModel, buildTriviaShareText } from '../lib/trivia-share';
import { createTriviaShareCard } from '../lib/trivia-share-card';

export default function TriviaResultPage({ score, total, onRestart }) {
  const [shareFeedback, setShareFeedback] = useState('');
  const percentage = total > 0 ? Math.round((score / total) * 100) : 0;
  const message = percentage >= 80
    ? 'Você tem o samba no pé e na memória!'
    : 'Que tal ouvir mais um samba e tentar de novo?';
  const shareUrl = typeof window !== 'undefined' ? window.location.href : '';
  const shareText = buildTriviaShareText({ score, total, url: shareUrl });
  const shareUrls = buildSocialShareUrls(shareText);
  const [shareCard, setShareCard] = useState(null);
  const [isPreparingCard, setIsPreparingCard] = useState(true);
  const [shareCardError, setShareCardError] = useState('');

  useEffect(() => {
    let isCurrent = true;
    let previewUrl = '';
    setIsPreparingCard(true);
    setShareCard(null);
    setShareCardError('');

    createTriviaShareCard(buildTriviaShareCardModel({ score, total, url: shareUrl }), `${import.meta.env.BASE_URL}pandeiro.png`)
      .then((file) => {
        if (!isCurrent) return;
        previewUrl = URL.createObjectURL(file);
        setShareCard({ file, previewUrl });
      })
      .catch(() => {
        if (isCurrent) setShareCardError('Não foi possível preparar a imagem. Tente baixar novamente mais tarde.');
      })
      .finally(() => {
        if (isCurrent) setIsPreparingCard(false);
      });

    return () => {
      isCurrent = false;
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [score, total, shareUrl]);

  const canShareCard = (() => {
    if (!shareCard || typeof navigator.share !== 'function' || typeof navigator.canShare !== 'function') return false;
    try {
      return navigator.canShare({ files: [shareCard.file] });
    } catch {
      return false;
    }
  })();

  const downloadShareCard = () => {
    if (!shareCard) {
      setShareFeedback(shareCardError || 'A imagem ainda está sendo preparada. Aguarde um instante.');
      return;
    }
    const link = document.createElement('a');
    link.href = shareCard.previewUrl;
    link.download = shareCard.file.name;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setShareFeedback('Imagem baixada. No Instagram, toque em + e escolha a imagem para publicar nos Stories ou no feed.');
  };

  const shareWithDevice = async () => {
    setShareFeedback('');
    if (!canShareCard) {
      setShareFeedback('O compartilhamento de imagem não está disponível neste navegador. Baixe o card e envie pelo Instagram.');
      return;
    }

    try {
      await navigator.share({
        files: [shareCard.file],
        title: 'Meu resultado no Desafio do Samba',
        text: shareText,
      });
    } catch (error) {
      if (error?.name !== 'AbortError') {
        setShareFeedback('Não foi possível abrir o menu do aparelho. Baixe o card e envie pelo Instagram.');
      }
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
        {shareCard ? (
          <figure className="share-card-preview">
            <img src={shareCard.previewUrl} alt={`Prévia do card vertical: ${score} de ${total} acertos, ${percentage}%`} />
            <figcaption>Card vertical pronto para Instagram Stories</figcaption>
          </figure>
        ) : (
          <p className="share-card-preparing" role="status" aria-live="polite">
            {shareCardError || (isPreparingCard ? 'Preparando seu card para compartilhar…' : '')}
          </p>
        )}
        <div className="result-share" aria-label="Compartilhar resultado">
          <span className="result-share__label">Compartilhe o link do quiz</span>
          <a className="button button--ghost" href={shareUrls.whatsapp} target="_blank" rel="noopener noreferrer">WhatsApp</a>
          <a className="button button--ghost" href={shareUrls.twitter} target="_blank" rel="noopener noreferrer">Twitter / X</a>
        </div>
        <section className="instagram-share-panel" aria-labelledby="instagram-share-title">
          <div>
            <p className="instagram-share-panel__eyebrow">SEU CARD ESTÁ PRONTO</p>
            <h2 id="instagram-share-title">Para Instagram Stories</h2>
            <p>Baixe a imagem vertical e, no Instagram, toque em + para escolher o card nos Stories ou no feed.</p>
          </div>
          <div className="instagram-share-panel__actions">
            {canShareCard && (
              <button type="button" className="button button--ghost" onClick={shareWithDevice}>
                Abrir menu de compartilhamento
              </button>
            )}
            <button type="button" className="button button--primary" onClick={downloadShareCard} disabled={isPreparingCard || !shareCard}>
              {isPreparingCard ? 'Preparando imagem…' : 'Baixar imagem para Instagram'}
            </button>
          </div>
        </section>
        {shareFeedback && <p className="result-share__feedback" role="status" aria-live="polite">{shareFeedback}</p>}
        <button type="button" className="button button--primary" onClick={onRestart}>Jogar novamente <span>↻</span></button>
      </section>
    </main>
  );
}
