import test from 'node:test';
import assert from 'node:assert/strict';
import { buildSocialShareUrls, buildTriviaShareCardModel, buildTriviaShareText } from './trivia-share.js';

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

test('creates a story card model with normalized score and celebratory copy', () => {
  assert.deepEqual(
    buildTriviaShareCardModel({ score: 4, total: 5, url: 'https://samba.example/trivia' }),
    {
      score: 4,
      total: 5,
      percentage: 80,
      url: 'https://samba.example/trivia',
      linkLabel: 'samba.example/trivia',
      headline: 'Você tem o samba no pé e na memória!',
      callToAction: 'E aí, consegue fazer melhor?',
    },
  );
});

test('uses the public app address instead of exposing a localhost link in the story card', () => {
  assert.equal(
    buildTriviaShareCardModel({ score: 3, total: 5, url: 'http://127.0.0.1:4176/samba-app/trivia' }).linkLabel,
    'rherik.github.io/samba-app',
  );
});

test('keeps story card percentages finite when the trivia has no questions', () => {
  assert.equal(buildTriviaShareCardModel({ score: 4, total: 0, url: '' }).percentage, 0);
});
