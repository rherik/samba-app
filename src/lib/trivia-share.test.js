import test from 'node:test';
import assert from 'node:assert/strict';
import { buildSocialShareUrls, buildTriviaShareText } from './trivia-share.js';

test('builds a share message with score, percentage, and result URL', () => {
  assert.equal(
    buildTriviaShareText({ score: 8, total: 10, url: 'https://samba.example/resultado' }),
    'Fiz 8 de 10 pontos (80%) no Desafio do Samba! Você consegue fazer melhor? https://samba.example/resultado',
  );
});

test('creates encoded WhatsApp and Twitter share URLs', () => {
  const text = 'Fiz 8 de 10 pontos (80%) no Desafio do Samba! https://samba.example/resultado';
  const links = buildSocialShareUrls(text);
  assert.equal(links.whatsapp, `https://wa.me/?text=${encodeURIComponent(text)}`);
  assert.equal(links.twitter, `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`);
});

test('handles a zero-question result without producing a non-finite percentage', () => {
  assert.match(buildTriviaShareText({ score: 0, total: 0, url: 'https://samba.example' }), /0%/);
});
