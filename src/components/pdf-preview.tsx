'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Printer, Loader2 } from 'lucide-react';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import type { Content } from '@/app/page';

declare module 'jspdf' {
  interface jsPDF {
    autoTable: (options: any) => jsPDF;
  }
}

type PdfPreviewProps = {
  content: Content;
};

export function PdfPreview({ content }: PdfPreviewProps) {
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);

  const handleDownload = async () => {
    setIsGeneratingPdf(true);
    try {
      const doc = new jsPDF();
      const pageHeight = doc.internal.pageSize.height;
      let y = 15; // Initial y position

      // --- Title ---
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(18);
      doc.text('Web Article Summary', 14, y);
      y += 15;

      // --- Summary Section ---
      doc.setFontSize(14);
      doc.text('Overview', 14, y);
      y += 8;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(11);
      const summaryLines = doc.splitTextToSize(content.summary, 180);
      
      // Check for page overflow
      if (y + summaryLines.length * 5 > pageHeight - 20) {
        doc.addPage();
        y = 15;
      }
      doc.text(summaryLines, 14, y);
      y += summaryLines.length * 5 + 10;
      

      // --- Tables Section ---
      if (content.tables && content.tables.length > 0) {
        for (const table of content.tables) {
           // Check for page overflow before adding a table
          if (y + 30 > pageHeight - 20) { // Approximate height for header + a few rows
            doc.addPage();
            y = 15;
          }

          doc.setFontSize(14);
          doc.setFont('helvetica', 'bold');
          doc.text(table.title, 14, y);
          y += 8;

          doc.autoTable({
            head: [table.headers],
            body: table.rows,
            startY: y,
            theme: 'grid',
            headStyles: { fillColor: [22, 160, 133] },
            styles: {
              font: 'helvetica',
              fontSize: 10,
              cellPadding: 2,
            },
            didDrawPage: (data) => {
              y = data.cursor?.y ?? 15; // Update y after table draws
            }
          });
          y = doc.autoTable.previous.finalY + 10;
        }
      }

      doc.save('web-summary.pdf');

    } catch (error) {
      console.error("Error generating PDF:", error);
    } finally {
      setIsGeneratingPdf(false);
    }
  };


  return (
    <Card className="shadow-lg animate-in fade-in-50 duration-500">
       <div id="printable-content" className="p-4">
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
            {content.tables && content.tables.length > 0 ? (
              <pre className="bg-muted p-4 rounded-md text-sm text-muted-foreground overflow-x-auto font-code whitespace-pre-wrap">
                {content.tables.map(t => `Title: ${t.title}\n` + t.rows.map(r => r.join(' | ')).join('\n')).join('\n\n')}
              </pre>
            ) : (
               <p className="text-muted-foreground">No tables were generated from the article.</p>
            )}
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
