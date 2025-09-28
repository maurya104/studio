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

  const handleDownload = async () => {
    const printableContent = document.getElementById('printable-content');
    if (!printableContent) return;

    setIsGeneratingPdf(true);
    try {
      // Apply light-theme classes for PDF generation
      printableContent.classList.remove('dark-theme-class-for-pdf'); // A placeholder in case you have one
      printableContent.classList.add('light-theme-for-pdf');
      
      const canvas = await html2canvas(printableContent, {
        scale: 2, // Higher scale for better quality
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff'
      });
      
      // Remove the temporary class
      printableContent.classList.remove('light-theme-for-pdf');


      const imgData = canvas.toDataURL('image/png');
      
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'px',
        format: 'a4'
      });
      
      const imgWidth = pdf.internal.pageSize.getWidth();
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;
      let position = 0;
      
      pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
      heightLeft -= pdf.internal.pageSize.getHeight();

      while (heightLeft > 0) {
        position = -imgHeight + heightLeft;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pdf.internal.pageSize.getHeight();
      }
      
      pdf.save('web-summary.pdf');

    } catch (error) {
      console.error("Error generating PDF:", error);
    } finally {
      setIsGeneratingPdf(false);
    }
  };


  return (
    <Card className="shadow-lg animate-in fade-in-50 duration-500">
       <div id="printable-content" className="bg-card text-card-foreground p-4">
        <style>
          {`
            .light-theme-for-pdf {
              --background: 278 26% 90%;
              --foreground: 270 20% 11%;
              --card: #ffffff;
              --card-foreground: #000000;
              --popover: 278 26% 95%;
              --popover-foreground: 270 20% 11%;
              --primary: 270 50% 40%;
              --primary-foreground: 278 26% 98%;
              --secondary: 278 26% 85%;
              --secondary-foreground: 270 50% 40%;
              --muted: #f0f0f0;
              --muted-foreground: #555555;
              --accent: 270 50% 60%;
              --accent-foreground: 278 26% 98%;
              --destructive: 0 84.2% 60.2%;
              --destructive-foreground: 0 0% 98%;
              --border: #e0e0e0;
              --input: #e0e0e0;
              --ring: 270 50% 60%;
              background-color: hsl(var(--card));
              color: hsl(var(--card-foreground));
            }
            .light-theme-for-pdf .bg-muted {
              background-color: hsl(var(--muted));
            }
            .light-theme-for-pdf .text-muted-foreground {
              color: hsl(var(--muted-foreground));
            }
            .light-theme-for-pdf .border-b {
              border-bottom-color: hsl(var(--border));
            }
          `}
        </style>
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
        <Button onClick={handleDownload} className="w-full" size="lg" disabled={isGeneratingPdf}>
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
