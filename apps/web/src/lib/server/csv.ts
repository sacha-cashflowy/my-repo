import type { CsvPreview, EnrichmentInput, EnrichmentResult } from '$lib/types/enrichment';

function splitCsvLine(line: string) {
  const cells: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let index = 0; index < line.length; index += 1) {
    const char = line[index];
    const next = line[index + 1];

    if (char === '"' && inQuotes && next === '"') {
      current += '"';
      index += 1;
      continue;
    }

    if (char === '"') {
      inQuotes = !inQuotes;
      continue;
    }

    if (char === ',' && !inQuotes) {
      cells.push(current.trim());
      current = '';
      continue;
    }

    current += char;
  }

  cells.push(current.trim());
  return cells;
}

function normalizeHeader(header: string) {
  return header.trim().toLowerCase();
}

function parseAmount(rawAmount: string) {
  if (!rawAmount) {
    return undefined;
  }

  const cleaned = rawAmount.replace(/[$,\s]/g, '');
  const parsed = Number.parseFloat(cleaned);
  return Number.isFinite(parsed) ? parsed : undefined;
}

export function parseCsvText(text: string, rowLimit = 1_000): CsvPreview {
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length === 0) {
    return { rows: [], errors: ['CSV payload is empty.'] };
  }

  const headers = splitCsvLine(lines[0]).map(normalizeHeader);
  const rows: EnrichmentInput[] = [];
  const errors: string[] = [];

  for (const line of lines.slice(1)) {
    if (rows.length >= rowLimit) {
      errors.push(`CSV exceeds the row limit of ${rowLimit}.`);
      break;
    }

    const cells = splitCsvLine(line);
    const entry = Object.fromEntries(headers.map((header, index) => [header, cells[index] ?? '']));
    const amount = parseAmount(entry.amount);
    const direction = entry.direction === 'debit' || entry.direction === 'credit' ? entry.direction : undefined;

    if (!entry.description) {
      errors.push(`Missing description in row ${rows.length + errors.length + 2}.`);
      continue;
    }

    if (amount === undefined && !direction) {
      errors.push(`Row "${entry.description}" is missing amount or direction.`);
      continue;
    }

    rows.push({
      description: entry.description,
      amount,
      direction,
      currency: entry.currency || undefined,
      date: entry.date || undefined,
      merchant_hint: entry.merchant_hint || undefined,
      country: entry.country || undefined
    });
  }

  return { rows, errors };
}

function csvEscape(value: string | number | null | undefined) {
  if (value === null || value === undefined) {
    return '';
  }

  const stringified = String(value);
  if (!/[,"\n]/.test(stringified)) {
    return stringified;
  }

  return `"${stringified.replaceAll('"', '""')}"`;
}

export function resultsToCsv(results: EnrichmentResult[]) {
  const headers = [
    'description',
    'amount',
    'direction',
    'currency',
    'date',
    'merchant_hint',
    'country',
    'merchant_name',
    'logo_url',
    'category',
    'subcategory',
    'confidence',
    'source',
    'status',
    'error'
  ];

  const body = results.map((result) =>
    [
      result.input.description,
      result.input.amount,
      result.input.direction,
      result.input.currency,
      result.input.date,
      result.input.merchant_hint,
      result.input.country,
      result.merchant_name,
      result.logo_url,
      result.category,
      result.subcategory,
      result.confidence,
      result.source,
      result.status,
      result.error
    ]
      .map(csvEscape)
      .join(',')
  );

  return [headers.join(','), ...body].join('\n');
}
