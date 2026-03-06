import OpenAI from 'openai';
import { z } from 'zod';
import { TAXONOMY } from '$lib/config/taxonomy';
import type { EnrichmentInput } from '$lib/types/enrichment';
import { getServerConfig } from '$lib/server/env';

const responseSchema = z.object({
  merchant_name: z.string().min(1),
  merchant_domain: z.string().nullable(),
  category: z.string().min(1),
  subcategory: z.string().min(1),
  confidence: z.number().min(0).max(1)
});

type AiClassification = z.infer<typeof responseSchema>;

let client: OpenAI | null = null;

function getClient() {
  const { openAiApiKey } = getServerConfig();

  if (!openAiApiKey) {
    return null;
  }

  if (!client) {
    client = new OpenAI({ apiKey: openAiApiKey });
  }

  return client;
}

export async function classifyWithAi(input: EnrichmentInput, merchantName: string): Promise<AiClassification | null> {
  const openai = getClient();

  if (!openai) {
    return null;
  }

  const taxonomyReference = TAXONOMY.map((entry) => `${entry.category}:${entry.subcategory}`).join(', ');

  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-4.1-mini',
      response_format: { type: 'json_object' },
      temperature: 0.1,
      messages: [
        {
          role: 'system',
          content:
            'You classify bank transactions. Return strict JSON with merchant_name, merchant_domain, category, subcategory, confidence.'
        },
        {
          role: 'user',
          content: JSON.stringify({
            transaction: input,
            merchant_guess: merchantName,
            taxonomy: taxonomyReference,
            instructions: [
              'Use only taxonomy category/subcategory pairs from the provided list.',
              'merchant_domain should be null if unknown.',
              'Confidence must be conservative when the input is ambiguous.'
            ]
          })
        }
      ]
    });

    const content = completion.choices[0]?.message.content;

    if (!content) {
      return null;
    }

    const parsed = JSON.parse(content);
    return responseSchema.parse(parsed);
  } catch {
    return null;
  }
}
