import * as cheerio from 'cheerio';
import type { CandidateInput, OfficialBrand, OfficialProductCandidate, SpecConfidenceLevel } from '../candidateTypes';
import {
  buildFilteredSpecsText,
  buildOfficialCandidate,
  cleanText,
  collectSpecTextFromSelectors,
  extractCapacityText,
  extractEnergyGradeText,
  extractNoiseText,
  extractSizeText,
  extractTypeText,
  inferConfidence,
  logPreprocessResult,
  pickKeyFeatures,
  sanitizeDisplayText,
  summarizeStructuredSpecs
} from './shared';

const REQUEST_HEADERS = {
  'User-Agent':
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_4_0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
  'Accept-Language': 'ko-KR,ko;q=0.9,en-US;q=0.8,en;q=0.7'
};

function shouldRunLookup(candidate: OfficialProductCandidate) {
  return Boolean(candidate.modelName) && (!candidate.specsText || candidate.specsText.length < 20);
}

function getLookupSelectors(brand: OfficialBrand): string[] {
  if (brand === 'Samsung') {
    return [
      'h1',
      'h2',
      '[data-modelcode]',
      'section:contains("특장점") li',
      'section:contains("제품 정보") li',
      'section:contains("기본 정보") li',
      'main table tr',
      'main dl dt',
      'main dl dd',
      '[class*="spec"] li',
      '[class*="feature"] li'
    ];
  }

  return [
    'h1',
    'h2',
    '[data-model-name]',
    'section:contains("제품 정보") li',
    'section:contains("상세 정보") li',
    'main table tr',
    'main dl dt',
    'main dl dd',
    '[class*="spec"] li',
    '[class*="feature"] li',
    '[class*="summary"] li'
  ];
}

function getPriceText($: cheerio.CheerioAPI): string | null {
  return (
    sanitizeDisplayText($('[data-price]').first().attr('data-price'), 60) ||
    sanitizeDisplayText($('[class*="price"]').first().text(), 60) ||
    sanitizeDisplayText($('*:contains("원")').filter((_, el) => $(el).text().includes('원')).first().text(), 60)
  );
}

function pickFirst<T>(...values: Array<T | null | undefined>) {
  for (const value of values) {
    if (value) return value;
  }
  return null;
}

function extractStructuredFields(lines: string[], title: string | null, existing: OfficialProductCandidate) {
  const titleJoined = cleanText(title);

  const capacityFromPage = pickFirst(...lines.map((line) => extractCapacityText(line)));
  const capacityFromTitle = extractCapacityText(titleJoined);
  const energyFromPage = pickFirst(...lines.map((line) => extractEnergyGradeText(line)));
  const typeFromPage = pickFirst(...lines.map((line) => extractTypeText(line)));
  const typeFromTitle = extractTypeText(titleJoined);
  const noiseFromPage = pickFirst(...lines.map((line) => extractNoiseText(line)));
  const sizeFromPage = pickFirst(...lines.map((line) => extractSizeText(line)));

  const capacityText = existing.capacityText ?? capacityFromPage ?? capacityFromTitle;
  const energyGradeText = existing.energyGradeText ?? energyFromPage;
  const typeText = existing.typeText ?? typeFromPage ?? typeFromTitle;
  const noiseText = existing.noiseText ?? noiseFromPage;
  const sizeText = existing.sizeText ?? sizeFromPage;

  return {
    capacityText,
    energyGradeText,
    typeText,
    noiseText,
    sizeText,
    specConfidence: {
      modelName: (existing.modelName ? 'high' : 'none') as SpecConfidenceLevel,
      capacity: inferConfidence(capacityText, existing.capacityText ? 'page' : capacityFromPage ? 'page' : capacityFromTitle ? 'title' : 'none'),
      energyGrade: inferConfidence(energyGradeText, existing.energyGradeText ? 'page' : energyFromPage ? 'page' : 'none'),
      type: inferConfidence(typeText, existing.typeText ? 'page' : typeFromPage ? 'page' : typeFromTitle ? 'title' : 'none'),
      noise: inferConfidence(noiseText, noiseFromPage ? 'page' : 'none'),
      size: inferConfidence(sizeText, sizeFromPage ? 'page' : 'none')
    }
  };
}

export async function enrichCandidateByModelLookup(
  candidate: CandidateInput,
  product: OfficialProductCandidate
): Promise<OfficialProductCandidate> {
  if (!shouldRunLookup(product)) {
    console.log('[candidate-final] structured-fields', {
      rawInput: product.rawInput,
      modelName: product.modelName,
      capacityText: product.capacityText,
      energyGradeText: product.energyGradeText,
      typeText: product.typeText,
      noiseText: product.noiseText,
      sizeText: product.sizeText,
      featuresCount: product.features.length,
      specsTextLength: product.specsText?.length ?? 0
    });
    return product;
  }

  console.log('[model-lookup] start', { rawInput: product.rawInput, modelName: product.modelName, brand: product.brand });

  try {
    const response = await fetch(product.url, { headers: REQUEST_HEADERS, redirect: 'follow' });
    if (!response.ok) {
      console.log('[model-lookup] failed-fields', { rawInput: product.rawInput, status: response.status });
      return product;
    }

    console.log('[model-lookup] source-page-opened', { rawInput: product.rawInput, url: response.url });
    const html = await response.text();
    const $ = cheerio.load(html);

    const title =
      sanitizeDisplayText($('meta[property="og:title"]').attr('content'), 160) ||
      sanitizeDisplayText($('h1').first().text(), 160) ||
      product.name;
    const rawLines = collectSpecTextFromSelectors($, getLookupSelectors(product.brand));
    const filteredSpecsText = buildFilteredSpecsText(rawLines, `lookup:${product.brand}:${product.rawInput}`);
    const filteredLines = filteredSpecsText ? filteredSpecsText.split(' / ') : [];
    const fields = extractStructuredFields(filteredLines, title, product);
    const features = pickKeyFeatures([...product.features, ...rawLines]);
    const specsText = product.specsText ?? filteredSpecsText ?? summarizeStructuredSpecs(fields);
    const recoveredName = product.name || title || `${product.brand} ${product.modelName ?? '제품'}`;
    logPreprocessResult(product.rawInput, product.modelName, specsText);

    console.log('[model-lookup] recovered-fields', {
      rawInput: product.rawInput,
      capacityText: fields.capacityText,
      energyGradeText: fields.energyGradeText,
      typeText: fields.typeText,
      noiseText: fields.noiseText,
      sizeText: fields.sizeText,
      featuresCount: features.length
    });

    const finalCandidate = buildOfficialCandidate(candidate, product.rawInput, {
      ...product,
      name: recoveredName,
      url: response.url,
      priceText: product.priceText ?? getPriceText($),
      summary: product.summary ?? summarizeStructuredSpecs(fields),
      features,
      specsText,
      capacityText: fields.capacityText,
      energyGradeText: fields.energyGradeText,
      typeText: fields.typeText,
      noiseText: fields.noiseText,
      sizeText: fields.sizeText,
      specConfidence: fields.specConfidence
    });

    console.log('[candidate-final] structured-fields', {
      rawInput: finalCandidate.rawInput,
      modelName: finalCandidate.modelName,
      capacityText: finalCandidate.capacityText,
      energyGradeText: finalCandidate.energyGradeText,
      typeText: finalCandidate.typeText,
      noiseText: finalCandidate.noiseText,
      sizeText: finalCandidate.sizeText,
      featuresCount: finalCandidate.features.length,
      specsTextLength: finalCandidate.specsText?.length ?? 0
    });

    return finalCandidate;
  } catch (error) {
    console.log('[model-lookup] failed-fields', {
      rawInput: product.rawInput,
      message: error instanceof Error ? error.message : String(error)
    });
    console.log('[candidate-final] structured-fields', {
      rawInput: product.rawInput,
      modelName: product.modelName,
      capacityText: product.capacityText,
      energyGradeText: product.energyGradeText,
      typeText: product.typeText,
      noiseText: product.noiseText,
      sizeText: product.sizeText,
      featuresCount: product.features.length,
      specsTextLength: product.specsText?.length ?? 0
    });
    return product;
  }
}
