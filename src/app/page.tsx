'use client';

import { useState } from 'react';
import { Newspaper, Loader2, FileWarning } from 'lucide-react';
import { UrlForm } from '@/components/url-form';
import { PdfPreview } from '@/components/pdf-preview';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import type { GenerateTablesFromArticleOutput } from '@/ai/flows/generate-tables-from-article';


export type Content = {
  summary: string;
  tables: GenerateTablesFromArticleOutput['tables'];
};

export default function Home() {
  const [content, setContent] = useState<Content | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  return (
    <main className="min-h-screen container mx-auto p-4 sm:p-8 flex flex-col items-center">
      <header className="w-full max-w-2xl text-center mb-8">
        <div className="inline-flex items-center gap-4 mb-4">
          <Newspaper className="w-12 h-12 text-primary" />
          <h1 className="text-4xl sm:text-5xl font-bold font-headline tracking-tight">
            Web2PDF Summarizer
          </h1>
        </div>
        <p className="text-lg text-muted-foreground">
          Turn any web article into a summarized, formatted PDF document instantly.
        </p>
      </header>

      <Card className="w-full max-w-2xl shadow-lg">
        <CardHeader>
          <CardTitle className="font-headline text-2xl">Start Here</CardTitle>
          <CardDescription>
            Enter the URL of the article you want to process.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <UrlForm setContent={setContent} setIsLoading={setIsLoading} setError={setError} />
        </CardContent>
      </Card>

      <div className="w-full max-w-2xl mt-8">
        {isLoading && (
          <Card className="shadow-lg">
            <CardHeader>
              <Skeleton className="h-8 w-3/4" />
              <Skeleton className="h-5 w-1/2" />
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-center p-8">
                <Loader2 className="w-12 h-12 animate-spin text-primary" />
              </div>
              <Skeleton className="h-6 w-full" />
              <Skeleton className="h-6 w-5/6" />
              <Skeleton className="h-6 w-full" />
            </CardContent>
          </Card>
        )}
        
        {error && !isLoading && (
          <Card className="border-destructive shadow-lg">
            <CardHeader>
              <div className="flex items-center gap-4">
                <FileWarning className="w-8 h-8 text-destructive" />
                <CardTitle className="font-headline text-destructive text-2xl">An Error Occurred</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-destructive-foreground bg-destructive/20 p-4 rounded-md">{error}</p>
            </CardContent>
          </Card>
        )}

        {content && !isLoading && <PdfPreview content={content} />}
      </div>
    </main>
  );
}
