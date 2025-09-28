'use client';

import type { Dispatch, SetStateAction } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { generatePdfContent } from '@/app/actions';
import { useToast } from "@/hooks/use-toast";
import { Link, Loader2 } from 'lucide-react';

const formSchema = z.object({
  url: z.string().url({ message: 'Please provide a valid URL.' }),
});

type Content = { summary: string; tables: string };

type UrlFormProps = {
  setContent: Dispatch<SetStateAction<Content | null>>;
  setIsLoading: Dispatch<SetStateAction<boolean>>;
  setError: Dispatch<SetStateAction<string | null>>;
};

export function UrlForm({ setContent, setIsLoading, setError }: UrlFormProps) {
  const { toast } = useToast();
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      url: '',
    },
  });

  const { isSubmitting } = form.formState;

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    setError(null);
    setContent(null);

    const result = await generatePdfContent(values.url);

    if (result.error) {
      setError(result.error);
      toast({
        variant: "destructive",
        title: "Oh no! Something went wrong.",
        description: result.error,
      });
    } else if (result.summary && result.tables) {
      setContent({ summary: result.summary, tables: result.tables });
    }
    
    setIsLoading(false);
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="url"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="sr-only">Article URL</FormLabel>
              <div className="relative">
                <Link className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <FormControl>
                  <Input 
                    placeholder="https://example.com/article..." 
                    {...field} 
                    className="pl-10 text-base"
                  />
                </FormControl>
              </div>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button 
          type="submit" 
          className="w-full bg-accent text-accent-foreground hover:bg-accent/90 text-lg py-6"
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <Loader2 className="mr-2 h-6 w-6 animate-spin" />
          ) : (
            'Generate Summary & Tables'
          )}
        </Button>
      </form>
    </Form>
  );
}
