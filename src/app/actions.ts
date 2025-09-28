'use server';

import { summarizeWebArticle } from '@/ai/flows/summarize-web-article';
import { generateTablesFromArticle, GenerateTablesFromArticleOutput } from '@/ai/flows/generate-tables-from-article';

async function extractTextFromHtml(html: string): Promise<string> {
  // This is a basic implementation. A library like Cheerio would be more robust.
  let cleanHtml = html
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '')
    .replace(/<nav\b[^>]*>[\s\S]*?<\/nav>/gi, '')
    .replace(/<header\b[^>]*>[\s\S]*?<\/header>/gi, '')
    .replace(/<footer\b[^>]*>[\s\S]*?<\/footer>/gi, '')
    .replace(/<aside\b[^>]*>[\s\S]*?<\/aside>/gi, '');

  const articleMatch = /<article\b[^>]*>([\s\S]*?)<\/article>/i.exec(cleanHtml);
  if (articleMatch && articleMatch[1]) {
    return articleMatch[1].replace(/<[^>]+>/g, ' ').replace(/\s\s+/g, ' ').trim();
  }

  const mainMatch = /<main\b[^>]*>([\s\S]*?)<\/main>/i.exec(cleanHtml);
  if (mainMatch && mainMatch[1]) {
    return mainMatch[1].replace(/<[^>]+>/g, ' ').replace(/\s\s+/g, ' ').trim();
  }

  // A more generic fallback
  const bodyText = html.split(/<body[^>]*>/i)[1]?.split(/<\/body>/i)[0] || '';
  const noTags = bodyText.replace(/<[^>]+>/g, ' ');
  const singleSpaced = noTags.replace(/\s\s+/g, ' ');
  return singleSpaced.trim();
}


type ActionResponse = {
  summary?: string;
  tables?: GenerateTablesFromArticleOutput['tables'];
  error?: string;
}

export async function generatePdfContent(url: string): Promise<ActionResponse> {
  try {
    if (!url || !URL.canParse(url) || !url.startsWith('http')) {
      return { error: 'Please enter a valid URL beginning with http or https.' };
    }

    const response = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } });
    if (!response.ok) {
      return { error: `Failed to fetch the URL. Server responded with status: ${response.status}` };
    }
    const htmlContent = await response.text();

    const articleText = await extractTextFromHtml(htmlContent);

    if (!articleText || articleText.length < 200) {
      return { error: 'Could not extract sufficient text content from the provided URL. The page might be too simple, or JavaScript-rendered.' };
    }
    
    // We need to pass the URL to the summarizer and the extracted text to the table generator.
    // Let's run them in parallel to save time.
    const [summaryResult, tablesResult] = await Promise.all([
        summarizeWebArticle({ url }).catch(e => ({ error: `Summarization failed: ${e.message}` })),
        generateTablesFromArticle({ articleText }).catch(e => ({ error: `Table generation failed: ${e.message}` })),
    ]);

    const summaryError = 'summary' in summaryResult ? undefined : (summaryResult as any).error;
    const tableError = 'tables' in tablesResult ? undefined : (tablesResult as any).error;

    if (summaryError || tableError) {
        return { error: [summaryError, tableError].filter(Boolean).join('; ') };
    }


    return {
      summary: (summaryResult as any).summary,
      tables: (tablesResult as any).tables,
    };

  } catch (e: any) {
    console.error(e);
    if (e.name === 'TypeError' && e.message.includes('fetch')) {
        return { error: 'A network error occurred. This might be due to a CORS policy on the target website. This action must be run on a server to avoid this.' };
    }
    return { error: `An unexpected error occurred: ${e.message}` };
  }
}
