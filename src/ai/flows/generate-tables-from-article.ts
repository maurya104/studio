'use server';

/**
 * @fileOverview This file defines a Genkit flow that takes an article text and generates tables from it.
 *
 * - generateTablesFromArticle - A function that takes article text as input and returns a string representation of tables extracted from the article.
 * - GenerateTablesFromArticleInput - The input type for the generateTablesFromArticle function.
 * - GenerateTablesFromArticleOutput - The return type for the generateTablesFromArticle function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateTablesFromArticleInputSchema = z.object({
  articleText: z.string().describe('The text content of the article.'),
});

export type GenerateTablesFromArticleInput = z.infer<
  typeof GenerateTablesFromArticleInputSchema
>;

const GenerateTablesFromArticleOutputSchema = z.object({
  tables: z.string().describe('A string representation of tables extracted from the article.'),
});

export type GenerateTablesFromArticleOutput = z.infer<
  typeof GenerateTablesFromArticleOutputSchema
>;

export async function generateTablesFromArticle(
  input: GenerateTablesFromArticleInput
): Promise<GenerateTablesFromArticleOutput> {
  return generateTablesFromArticleFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateTablesFromArticlePrompt',
  input: {schema: GenerateTablesFromArticleInputSchema},
  output: {schema: GenerateTablesFromArticleOutputSchema},
  prompt: `You are an AI expert in extracting structured data from text.
  Given the following article text, identify key data points and generate tables.
  Return the tables in a plain text format, suitable for inclusion in a PDF document.
  \nArticle Text: {{{articleText}}}`,
});

const generateTablesFromArticleFlow = ai.defineFlow(
  {
    name: 'generateTablesFromArticleFlow',
    inputSchema: GenerateTablesFromArticleInputSchema,
    outputSchema: GenerateTablesFromArticleOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
