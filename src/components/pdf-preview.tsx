'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Printer, Loader2 } from 'lucide-react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

type Content = {
  summary: string;
  tables: string;
};

type PdfPreviewProps = {
  content: Content;
};

export function PdfPreview({ content }: PdfPreviewProps) {
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);

  const handlePrint = async () => {
    const printableContent = document.getElementById('printable-content');
    if (printableContent) {
      setIsGeneratingPdf(true);
      try {
        const canvas = await html2canvas(printableContent, {
          scale: 2, // Higher scale for better quality
          useCORS: true,
          logging: false,
          backgroundColor: window.getComputedStyle(document.body).getPropertyValue('background-color')
        });
        const imgData = canvas.toDataURL('image/png');
        
        const pdf = new jsPDF({
          orientation: 'portrait',
          unit: 'px',
          format: [canvas.width, canvas.height]
        });
        
        pdf.addImage(imgData, 'PNG', 0, 0, canvas.width, canvas.height);
        pdf.save('web-summary.pdf');

      } catch (error) {
        console.error("Error generating PDF:", error);
      } finally {
        setIsGeneratingPdf(false);
      }
    }
  };


  return (
    <Card className="shadow-lg animate-in fade-in-50 duration-500">
      <div id="printable-content" className="bg-card text-card-foreground">
        <CardHeader>
          <CardTitle className="font-headline text-3xl">Generated Document</CardTitle>
          <CardDescription>
            Here is the summary and extracted data from the article.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-8">
          <div>
            <h2 className="font-headline text-2xl font-bold mb-4 border-b pb-2">
              Summary
            </h2>
            <p className="text-base leading-relaxed whitespace-pre-wrap">
              {content.summary}
            </p>
          </div>
          <Separator />
          <div>
            <h2 className="font-headline text-2xl font-bold mb-4 border-b pb-2">
              Extracted Tables
            </h2>
            <pre className="bg-muted p-4 rounded-md text-sm text-muted-foreground overflow-x-auto font-code whitespace-pre-wrap">
              {content.tables || 'No tables were generated from the article.'}
            </pre>
          </div>
        </CardContent>
      </div>
      <CardFooter>
        <Button onClick={handlePrint} className="w-full" size="lg" disabled={isGeneratingPdf}>
          {isGeneratingPdf ? (
            <>
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
              Generating PDF...
            </>
          ) : (
            <>
              <Printer className="mr-2 h-5 w-5" />
              Download as PDF
            </>
          )}
        </Button>
      </CardFooter>
    </Card>
  );
}
