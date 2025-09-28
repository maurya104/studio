'use server';

/**
 * @fileOverview Summarizes a web article given a URL.
 *
 * - summarizeWebArticle - A function that takes a URL and returns a summary of the article.
 * - SummarizeWebArticleInput - The input type for the summarizeWebArticle function.
 * - SummarizeWebArticleOutput - The return type for the summarizeWebArticle function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SummarizeWebArticleInputSchema = z.object({
  url: z.string().url().describe('The URL of the article to summarize.'),
});
export type SummarizeWebArticleInput = z.infer<typeof SummarizeWebArticleInputSchema>;

const SummarizeWebArticleOutputSchema = z.object({
  summary: z.string().describe('A concise summary of the article.'),
});
export type SummarizeWebArticleOutput = z.infer<typeof SummarizeWebArticleOutputSchema>;

export async function summarizeWebArticle(input: SummarizeWebArticleInput): Promise<SummarizeWebArticleOutput> {
  return summarizeWebArticleFlow(input);
}

const summarizeWebArticlePrompt = ai.definePrompt({
  name: 'summarizeWebArticlePrompt',
  input: {schema: SummarizeWebArticleInputSchema},
  output: {schema: SummarizeWebArticleOutputSchema},
  prompt: `Summarize the web article at the following URL:\n\n{{{url}}}`,
});

const summarizeWebArticleFlow = ai.defineFlow(
  {
    name: 'summarizeWebArticleFlow',
    inputSchema: SummarizeWebArticleInputSchema,
    outputSchema: SummarizeWebArticleOutputSchema,
  },
  async input => {
    const {output} = await summarizeWebArticlePrompt(input);
    return output!;
  }
);
