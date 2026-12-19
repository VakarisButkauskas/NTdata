import { CITY_DISTRICTS } from '../data/districts';

const patternsByCity = new Map();

export function separateGluedWords(value = '') {
  return value.replace(/(\p{Ll})(\p{Lu})/gu, '$1 $2');
}

function normalizeText(value = '') {
  return value
    .toString()
    .toLowerCase()
    .replace(/-/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function getDistrictPatterns(city) {
  if (!patternsByCity.has(city)) {
    const names = [...(CITY_DISTRICTS[city] || [])].sort(
      (a, b) => b.length - a.length
    );

    patternsByCity.set(
      city,
      names.map((name) => ({
        name,
        pattern: new RegExp('(?<!\\p{L})' + normalizeText(name) + '(?!\\p{L})', 'u')
      }))
    );
  }

  return patternsByCity.get(city);
}

export function findDistrict(city, rawTitle, fullText) {
  const patterns = getDistrictPatterns(city);
  const sources = [
    normalizeText(separateGluedWords(rawTitle || '')),
    normalizeText(separateGluedWords(fullText || ''))
  ];

  for (const source of sources) {
    const match = patterns.find(({ pattern }) => pattern.test(source));

    if (match) {
      return match.name;
    }
  }

  return 'Nenurodyta';
}
