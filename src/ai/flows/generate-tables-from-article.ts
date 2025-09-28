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

const TableSchema = z.object({
  title: z.string().describe('The title of the table.'),
  headers: z.array(z.string()).describe('The headers of the table columns.'),
  rows: z.array(z.array(z.string())).describe('The rows of the table, where each row is an array of strings.'),
});

const GenerateTablesFromArticleOutputSchema = z.object({
  tables: z.array(TableSchema).describe('An array of tables extracted from the article.'),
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
  Given the following article text, identify key data points and generate structured tables from them.
  Each table should have a title, a list of column headers, and a list of rows.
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
