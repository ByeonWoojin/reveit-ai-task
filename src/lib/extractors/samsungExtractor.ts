import * as cheerio from 'cheerio';
import type { CandidateErrorItem, CandidateInput, OfficialProductCandidate } from '../candidateTypes';
import {
  absoluteUrl,
  buildRelevantSummary,
  buildFilteredSpecsText,
  buildExtractorError,
  buildOfficialCandidate,
  collectSpecTextFromSelectors,
  collectRelevantSpecEntries,
  extractCapacityText,
  extractEnergyGradeText,
  extractJsonLdProduct,
  extractModelName,
  extractNoiseText,
  extractSizeText,
  extractTypeText,
  inferConfidence,
  logPreprocessResult,
  pickKeyFeatures,
  sanitizeDisplayText,
  summarizeStructuredSpecs,
  toCleanString,
  validateOfficialCandidateCore
} from './shared';

const REQUEST_HEADERS = {
  'User-Agent':
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_4_0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
  'Accept-Language': 'ko-KR,ko;q=0.9,en-US;q=0.8,en;q=0.7'
};

export async function extractSamsungProduct(
  candidate: CandidateInput,
  rawInput: string
): Promise<OfficialProductCandidate | CandidateErrorItem> {
  try {
    const response = await fetch(rawInput, { headers: REQUEST_HEADERS, redirect: 'follow' });
    if (!response.ok) {
      console.log('[samsung-extractor] fail', { rawInput, status: response.status });
      return buildExtractorError(candidate, rawInput, 'EXTRACTION_FAILED', '삼성 제품 페이지를 불러오지 못했습니다.', 'samsung.com');
    }

    const html = await response.text();
    const $ = cheerio.load(html);
    const jsonLd = extractJsonLdProduct($);
    const relevantSpecs = collectRelevantSpecEntries($);
    const rawSpecLines = [
      ...relevantSpecs.map((entry) => `${entry.label} ${entry.value}`),
      ...collectSpecTextFromSelectors($, [
        'h2:contains("스펙") + * li',
        'h2:contains("제품 정보") + * li',
        'h2:contains("기본 정보") + * li',
        'section table tr',
        'section dl dt',
        'section dl dd',
        'main table tr',
        'main dl dt',
        'main dl dd',
        '[class*="spec"] li',
        '[class*="spec"] td',
        '[class*="spec"] dd',
        '[class*="feature"] li',
        '[class*="feature"] dd'
      ])
    ];

    const name =
      sanitizeDisplayText(toCleanString(jsonLd?.name), 160) ||
      sanitizeDisplayText($('meta[property="og:title"]').attr('content'), 160) ||
      sanitizeDisplayText($('[data-modelcode]').closest('section').find('h1, h2').first().text(), 160) ||
      sanitizeDisplayText($('h1').first().text(), 160);
    const brand = 'Samsung' as const;
    const modelName = extractModelName(
      rawInput,
      name,
      sanitizeDisplayText($('meta[name="sku"]').attr('content'), 80) ||
        sanitizeDisplayText($('[data-modelcode]').attr('data-modelcode'), 80) ||
        sanitizeDisplayText($('*:contains("모델명")').first().next().text(), 80)
    );
    const imageUrl =
      absoluteUrl($('meta[property="og:image"]').attr('content') ?? '', response.url) ||
      absoluteUrl($('img').first().attr('src') ?? '', response.url);
    const jsonLdPrice = toCleanString((jsonLd?.offers as { price?: unknown } | undefined)?.price);
    const priceText =
      jsonLdPrice
        ? `${jsonLdPrice}원`
        : sanitizeDisplayText($('[data-price]').first().attr('data-price'), 60) ||
          sanitizeDisplayText($('*:contains("원")').filter((_, el) => $(el).text().includes('원')).first().text(), 60);
    const ratingText = null;
    const reviewCountText = null;
    const specsText = buildFilteredSpecsText(rawSpecLines, `samsung:${rawInput}`);
    const capacityText = extractCapacityText(specsText) ?? extractCapacityText(name);
    const energyGradeText = extractEnergyGradeText(specsText);
    const typeText = extractTypeText(name) ?? extractTypeText(specsText);
    const noiseText = extractNoiseText(specsText);
    const sizeText = extractSizeText(specsText);
    const summary = specsText || summarizeStructuredSpecs({ capacityText, energyGradeText, typeText, noiseText, sizeText }) || buildRelevantSummary(relevantSpecs);
    const features = pickKeyFeatures(
      $('[class*="feature"] li, [class*="feature"] dd, [class*="spec"] li, [class*="key"] li, main li, section li')
        .map((_, element) => $(element).text())
        .get()
    );
    logPreprocessResult(rawInput, modelName, specsText);

    const validation = validateOfficialCandidateCore(brand, name);
    if (!validation.ok) {
      console.log('[samsung-extractor] fail', { rawInput, reason: validation.message });
      return buildExtractorError(candidate, rawInput, 'INVALID_PRODUCT_DATA', validation.message, 'samsung.com');
    }

    const productName = name ?? '';
    console.log('[samsung-extractor] success', {
      rawInput,
      name: productName,
      modelName,
      weak: !specsText && features.length === 0
    });
    return buildOfficialCandidate(candidate, rawInput, {
      brand,
      name: productName,
      modelName,
      url: response.url,
      imageUrl,
      priceText,
      ratingText,
      reviewCountText,
      capacityText,
      energyGradeText,
      typeText,
      noiseText,
      sizeText,
      summary,
      features,
      specsText,
      specConfidence: {
        modelName: modelName ? 'high' : 'none',
        capacity: inferConfidence(capacityText, extractCapacityText(specsText) ? 'page' : extractCapacityText(name) ? 'title' : 'none'),
        energyGrade: inferConfidence(energyGradeText, extractEnergyGradeText(specsText) ? 'page' : 'none'),
        type: inferConfidence(typeText, extractTypeText(specsText) ? 'page' : extractTypeText(name) ? 'title' : 'none'),
        noise: inferConfidence(noiseText, extractNoiseText(specsText) ? 'page' : 'none'),
        size: inferConfidence(sizeText, extractSizeText(specsText) ? 'page' : 'none')
      }
    });
  } catch (error) {
    console.log('[samsung-extractor] fail', {
      rawInput,
      message: error instanceof Error ? error.message : String(error)
    });
    return buildExtractorError(candidate, rawInput, 'EXTRACTION_FAILED', '삼성 제품 정보를 추출하지 못했습니다.', 'samsung.com');
  }
}
