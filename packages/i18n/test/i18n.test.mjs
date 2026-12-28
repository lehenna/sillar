import assert from 'node:assert/strict';
import test from 'node:test';
import { acceptedLocales, createI18n, matchLocale } from '../dist/index.js';

const dictionaries = {
  en: { hello: 'Hello {name}', files: { one: '{count} file', other: '{count} files' }, only: 'Only English' },
  es: { hello: 'Hola {name}', files: { one: '{count} archivo', other: '{count} archivos' } },
};

test('translates, pluralizes and falls back', () => {
  const { t } = createI18n(dictionaries, 'es', 'en');
  assert.equal(t('hello', { name: 'Ada' }), 'Hola Ada');
  assert.equal(t('files', { count: 1 }), '1 archivo');
  assert.equal(t('files', { count: 3 }), '3 archivos');
  assert.equal(t('only'), 'Only English');
});

test('picks a locale from the request', () => {
  const header = 'fr;q=0.2, es-MX, en;q=0.8';
  assert.deepEqual(acceptedLocales(header), ['es-MX', 'en', 'fr']);
  assert.equal(matchLocale(['en', 'es'], 'en', undefined, ...acceptedLocales(header)), 'es');
  assert.equal(matchLocale(['en'], 'en', 'de'), 'en');
});
