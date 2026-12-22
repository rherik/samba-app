const STORY_WIDTH = 1080;
const STORY_HEIGHT = 1920;

function roundedRect(context, x, y, width, height, radius) {
  context.beginPath();
  context.moveTo(x + radius, y);
  context.arcTo(x + width, y, x + width, y + height, radius);
  context.arcTo(x + width, y + height, x, y + height, radius);
  context.arcTo(x, y + height, x, y, radius);
  context.arcTo(x, y, x + width, y, radius);
  context.closePath();
}

function drawWrappedText(context, text, centerX, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let currentY = y;

  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (context.measureText(candidate).width > maxWidth && line) {
      context.fillText(line, centerX, currentY);
      line = word;
      currentY += lineHeight;
    } else {
      line = candidate;
    }
  }

  if (line) context.fillText(line, centerX, currentY);
}

function loadImage(url) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('Não foi possível carregar a arte de fundo.'));
    image.src = url;
  });
}

export async function createTriviaShareCard(model, backgroundUrl) {
  if (typeof document === 'undefined') throw new Error('O card só pode ser criado no navegador.');

  const canvas = document.createElement('canvas');
  canvas.width = STORY_WIDTH;
  canvas.height = STORY_HEIGHT;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Este navegador não consegue criar o card de compartilhamento.');

  const background = context.createLinearGradient(0, 0, STORY_WIDTH * 0.78, STORY_HEIGHT);
  background.addColorStop(0, '#132c27');
  background.addColorStop(0.5, '#0e1b1b');
  background.addColorStop(1, '#171615');
  context.fillStyle = background;
  context.fillRect(0, 0, STORY_WIDTH, STORY_HEIGHT);

  const topGlow = context.createRadialGradient(850, 370, 20, 850, 370, 710);
  topGlow.addColorStop(0, 'rgba(231,184,92,.4)');
  topGlow.addColorStop(1, 'rgba(231,184,92,0)');
  context.fillStyle = topGlow;
  context.fillRect(0, 0, STORY_WIDTH, 1120);

  const lowerGlow = context.createRadialGradient(130, 1500, 10, 130, 1500, 660);
  lowerGlow.addColorStop(0, 'rgba(209,92,69,.2)');
  lowerGlow.addColorStop(1, 'rgba(209,92,69,0)');
  context.fillStyle = lowerGlow;
  context.fillRect(0, 930, STORY_WIDTH, 990);

  context.save();
  context.strokeStyle = 'rgba(244,213,146,.14)';
  context.lineWidth = 2;
  for (let radius = 180; radius <= 590; radius += 82) {
    context.beginPath();
    context.arc(540, 1000, radius, 0, Math.PI * 2);
    context.stroke();
  }
  context.restore();

  try {
    const instrument = await loadImage(backgroundUrl);
    context.save();
    context.globalAlpha = 0.22;
    context.drawImage(instrument, 100, 620, 880, 880);
    context.restore();
  } catch {
    // The layered color and circle artwork still provide a usable card if the image is unavailable.
  }

  context.fillStyle = '#e7b85c';
  context.font = '700 34px Arial, sans-serif';
  context.fillText('SAMBA CARIOCA', 92, 150);
  context.fillStyle = 'rgba(248,244,236,.72)';
  context.font = '500 22px Arial, sans-serif';
  context.fillText('CARNAVAL, MEMÓRIA E PAIXÃO', 94, 194);

  context.strokeStyle = 'rgba(248,244,236,.28)';
  context.lineWidth = 2;
  context.beginPath();
  context.moveTo(92, 240);
  context.lineTo(988, 240);
  context.stroke();

  context.textAlign = 'center';
  context.fillStyle = 'rgba(248,244,236,.76)';
  context.font = '700 27px Arial, sans-serif';
  context.fillText('MEU RESULTADO NO TRIVIA', 540, 360);

  context.save();
  roundedRect(context, 74, 455, 932, 850, 38);
  context.fillStyle = 'rgba(10,18,18,.76)';
  context.fill();
  context.strokeStyle = 'rgba(231,184,92,.58)';
  context.lineWidth = 3;
  context.stroke();
  context.restore();

  context.textAlign = 'center';
  context.fillStyle = '#e7b85c';
  context.font = '700 160px Georgia, serif';
  context.fillText(`${model.score}/${model.total}`, 540, 760);
  context.fillStyle = 'rgba(248,244,236,.7)';
  context.font = '700 28px Arial, sans-serif';
  context.fillText('ACERTOS', 540, 825);

  context.save();
  roundedRect(context, 240, 875, 600, 92, 46);
  context.fillStyle = 'rgba(231,184,92,.16)';
  context.fill();
  context.strokeStyle = 'rgba(231,184,92,.7)';
  context.lineWidth = 2;
  context.stroke();
  context.fillStyle = '#f4d592';
  context.font = '700 38px Arial, sans-serif';
  context.fillText(`${model.percentage}% DE APROVEITAMENTO`, 540, 934);
  context.restore();

  context.fillStyle = '#f8f4ec';
  context.font = '700 39px Georgia, serif';
  drawWrappedText(context, model.headline, 540, 1065, 770, 56);
  context.textAlign = 'center';

  context.fillStyle = '#e7b85c';
  context.font = '700 32px Arial, sans-serif';
  context.fillText(model.callToAction, 540, 1175);

  context.textAlign = 'left';
  context.fillStyle = '#f8f4ec';
  context.font = '700 29px Arial, sans-serif';
  context.fillText('DESAFIO DO SAMBA', 92, 1480);
  context.fillStyle = 'rgba(248,244,236,.76)';
  context.font = '500 24px Arial, sans-serif';
  context.fillText('Conheça as escolas. Teste sua memória. Compartilhe o samba.', 92, 1530);

  context.fillStyle = '#e7b85c';
  context.font = '700 23px Arial, sans-serif';
  context.fillText(model.linkLabel, 92, 1785);
  context.fillStyle = 'rgba(248,244,236,.5)';
  context.font = '500 19px Arial, sans-serif';
  context.fillText('Desafio do Samba · compartilhe e marque quem vai jogar', 92, 1830);

  const blob = await new Promise((resolve, reject) => {
    canvas.toBlob((result) => {
      if (result) resolve(result);
      else reject(new Error('Não foi possível exportar a imagem do card.'));
    }, 'image/png');
  });

  return new File([blob], `samba-carioca-resultado-${model.score}-de-${model.total}.png`, { type: 'image/png' });
}
