import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');
const outputDir = path.join(projectRoot, 'data', 'quran');

const metadataUrl =
  'https://raw.githubusercontent.com/semarketir/quranjson/master/source/surah.json';
const tanzilUrl =
  'https://tanzil.net/pub/download/index.php?quranType=uthmani&outType=txt-2&agree=true&marks=true&sajdah=true&tatweel=true';
const BASMALA_TEXT = 'بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ';

function normalizeText(text) {
  return String(text ?? '')
    .replace(/^\uFEFF/, '')
    .replace(/\u00A0/g, ' ')
    .trim();
}

function toDisplayMode(id, hasSeparateBasmala) {
  if (id === 1) {
    return 'first-ayah-basmala';
  }

  if (id === 9) {
    return 'no-basmala';
  }

  return hasSeparateBasmala ? 'separate-basmala' : 'no-basmala';
}

async function getJson(url) {
  const response = await fetch(url, {
    headers: {
      Accept: 'application/json',
      'User-Agent': 'myApp-quran-importer',
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch ${url}: ${response.status}`);
  }

  return response.json();
}

async function main() {
  const metadataSource = await getJson(metadataUrl);
  const tanzilResponse = await fetch(tanzilUrl, {
    headers: {
      Accept: 'text/plain',
      'User-Agent': 'myApp-quran-importer',
    },
  });

  if (!tanzilResponse.ok) {
    throw new Error(`Failed to fetch Tanzil source: ${tanzilResponse.status}`);
  }

  const tanzilText = await tanzilResponse.text();
  const groupedAyahs = new Map();

  for (const line of tanzilText.split('\n')) {
    const trimmedLine = line.trim();
    if (!trimmedLine) {
      continue;
    }

    const parts = trimmedLine.split('|');
    if (parts.length < 3) {
      continue;
    }

    const surahId = Number(parts[0]);
    const ayahNumber = Number(parts[1]);
    const ayahText = normalizeText(parts.slice(2).join('|'));

    if (!groupedAyahs.has(surahId)) {
      groupedAyahs.set(surahId, []);
    }

    groupedAyahs.get(surahId).push({
      number: ayahNumber,
      text: ayahText,
    });
  }

  const surahs = [];
  const metadata = [];

  for (const sourceItem of metadataSource) {
    const id = Number(sourceItem.index);
    const sourceAyahs = groupedAyahs.get(id);

    if (!sourceAyahs?.length) {
      throw new Error(`Missing Tanzil data for surah ${id}`);
    }

    const ayahEntries = sourceAyahs.map((ayah) => ({ ...ayah }));
    let basmalaText = null;
    let hasSeparateBasmala = false;

    if (id !== 1 && id !== 9) {
      const firstAyah = ayahEntries[0];

      if (firstAyah?.text.startsWith(BASMALA_TEXT)) {
        basmalaText = BASMALA_TEXT;
        hasSeparateBasmala = true;
        firstAyah.text = normalizeText(firstAyah.text.slice(BASMALA_TEXT.length));
      }
    }

    const displayMode = toDisplayMode(id, hasSeparateBasmala);

    const surah = {
      id,
      name: normalizeText(sourceItem.titleAr),
      transliteration: normalizeText(sourceItem.title),
      ayahCount: Number(sourceItem.count),
      revelationType: sourceItem.type === 'Makkiyah' ? 'مكية' : 'مدنية',
      hasEmbeddedBasmala: id === 1 || hasSeparateBasmala,
      displayMode,
      basmalaText,
      ayahs: ayahEntries,
    };

    surahs.push(surah);
    metadata.push({
      id: surah.id,
      name: surah.name,
      transliteration: surah.transliteration,
      ayahCount: surah.ayahCount,
      revelationType: surah.revelationType,
      hasEmbeddedBasmala: surah.hasEmbeddedBasmala,
      displayMode: surah.displayMode,
    });
  }

  await mkdir(outputDir, { recursive: true });
  await writeFile(
    path.join(outputDir, 'metadata.json'),
    `${JSON.stringify(metadata, null, 2)}\n`,
    'utf8',
  );
  await writeFile(
    path.join(outputDir, 'surahs.json'),
    `${JSON.stringify(surahs, null, 2)}\n`,
    'utf8',
  );

  console.log(`Generated offline Quran data for ${surahs.length} surahs in ${outputDir}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
