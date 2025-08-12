'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Paintbrush, Save } from 'lucide-react';

const themeSchema = z.object({
  background: z.string().regex(/^(\d{1,3})\s(\d{1,3})%\s(\d{1,3})%$/, 'Invalid HSL format'),
  primary: z.string().regex(/^(\d{1,3})\s(\d{1,3})%\s(\d{1,3})%$/, 'Invalid HSL format'),
  accent: z.string().regex(/^(\d{1,3})\s(\d{1,3})%\s(\d{1,3})%$/, 'Invalid HSL format'),
});

type ThemeFormValues = z.infer<typeof themeSchema>;

function getCssVariableValue(variable: string): string {
    if (typeof window === 'undefined') return '';
    const value = getComputedStyle(document.documentElement).getPropertyValue(variable).trim();
    return value;
}

function setCssVariableValue(variable: string, value: string) {
    if (typeof window === 'undefined') return;
    document.documentElement.style.setProperty(variable, value);
}

export default function Settings() {
  const { toast } = useToast();
  const [initialValues, setInitialValues] = useState<ThemeFormValues>({
    background: '',
    primary: '',
    accent: '',
  });

  useEffect(() => {
    // We need to wait for the component to mount to access CSS variables
    setInitialValues({
        background: getCssVariableValue('--background'),
        primary: getCssVariableValue('--primary'),
        accent: getCssVariableValue('--accent'),
    });
  }, []);
  
  const form = useForm<ThemeFormValues>({
    resolver: zodResolver(themeSchema),
    values: initialValues,
  });


  const onSubmit = (data: ThemeFormValues) => {
    try {
        setCssVariableValue('--background', data.background);
        setCssVariableValue('--primary', data.primary);
        setCssVariableValue('--accent', data.accent);
        
        toast({
            title: 'Theme Updated',
            description: 'Your new theme has been applied.',
        });
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to apply theme. Please check your values.',
      });
    }
  };

  return (
    <div className="container mx-auto max-w-2xl p-4 sm:p-6 lg:p-8">
       <header className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
          Settings
        </h1>
        <p className="mt-2 text-muted-foreground">
          Customize your application experience.
        </p>
      </header>
      <Card>
        <CardHeader>
          <CardTitle className='flex items-center gap-2'><Paintbrush /> Theme Customization</CardTitle>
          <CardDescription>
            Change the look and feel of the app. Use HSL values (e.g., 217 91% 60%).
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="background"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Background Color</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., 196 75% 94%" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="primary"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Primary Color</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., 217 91% 60%" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="accent"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Accent Color</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., 208 71% 68%" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit">
                <Save className="mr-2 h-4 w-4" />
                Save Theme
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
