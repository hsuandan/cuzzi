import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const date = z.string()
  .regex(/^\d{4}(?:-(?:0[1-9]|1[0-2])(?:-(?:0[1-9]|[12]\d|3[01]))?)?$/)
  .refine((value) => {
    if (value.length < 10) return true;
    const [year, month, day] = value.split('-').map(Number);
    return day <= new Date(Date.UTC(year, month, 0)).getUTCDate();
  });
const nullableText = z.string().nullable();

const enroute = defineCollection({
  loader: glob({ base: './src/content/enroute', pattern: '**/*.md' }),
  schema: z.object({
    visibility: z.literal('public'),
    titles: z.array(z.object({
      text: z.string().min(1),
      lang: z.enum(['zh', 'en']).optional(),
      quoted: z.boolean().optional(),
    })).min(1),
    bookMeta: z.object({
      legacyBookId: z.number().int().positive(),
      title: z.string().min(1),
      subtitle: nullableText,
      author: nullableText,
      publisher: nullableText,
      isbn: nullableText,
      editionNote: nullableText,
      coverImageUrl: nullableText,
      coverSourceNote: nullableText,
      externalBookUrl: nullableText,
      externalBookPlatform: nullableText,
      description: nullableText,
      createdAt: z.string(),
      updatedAt: z.string(),
    }).optional(),
    encounters: z.array(z.object({
      date,
      place: z.string().optional(),
      text: z.string().min(1),
      legacySource: z.string().min(1).optional(),
    })).min(1),
  }),
});

export const collections = { enroute };
