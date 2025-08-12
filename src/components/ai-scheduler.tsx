
'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  estimateProjectTimeline,
  type EstimateProjectTimelineOutput,
} from '@/ai/flows/estimate-project-timeline';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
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
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import {
  CalendarClock,
  ClipboardList,
  Cpu,
  Loader2,
  ShieldAlert,
} from 'lucide-react';
import { format } from 'date-fns';
import { Skeleton } from './ui/skeleton';

const formSchema = z.object({
  projectDetails: z.string().min(20, {
    message: 'Project details must be at least 20 characters.',
  }),
  startDate: z.string().refine((val) => !isNaN(Date.parse(val)), {
    message: 'A valid start date is required.',
  }),
  availableResources: z.string().min(5, {
    message: 'Please list available resources.',
  }),
  pastProjects: z.string().optional(),
});

type FormData = z.infer<typeof formSchema>;

export default function AIScheduler() {
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<EstimateProjectTimelineOutput | null>(
    null
  );
  const { toast } = useToast();

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      projectDetails: '',
      startDate: format(new Date(), 'yyyy-MM-dd'),
      availableResources: '',
      pastProjects: '',
    },
  });

  async function onSubmit(values: FormData) {
    setIsLoading(true);
    setResult(null);
    try {
      const estimation = await estimateProjectTimeline(values);
      setResult(estimation);
    } catch (error) {
      console.error('Error estimating timeline:', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description:
          'Failed to generate project estimation. Please try again later.',
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="container mx-auto max-w-4xl p-4 sm:p-6 lg:p-8">
      <header className="mb-8 text-center">
        <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
          AI Project Scheduler
        </h1>
        <p className="mt-2 text-muted-foreground">
          Leverage AI to estimate project timelines and identify key tasks.
        </p>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>Project Details</CardTitle>
          <CardDescription>
            Provide the necessary information for an accurate estimation.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="projectDetails"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Project Description</FormLabel>
                    <FormControl>
                      <Textarea
                        rows={5}
                        placeholder="e.g., Complete kitchen remodel including new cabinets, countertops, flooring, and appliances..."
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <FormField
                  control={form.control}
                  name="startDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Proposed Start Date</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="availableResources"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Available Resources</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="e.g., 2 carpenters, 1 plumber"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <FormField
                control={form.control}
                name="pastProjects"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Similar Past Projects (Optional)</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="e.g., The Johnson kitchen remodel took 4 weeks with a similar team..."
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" disabled={isLoading} className="w-full sm:w-auto">
                {isLoading ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Cpu className="mr-2 h-4 w-4" />
                )}
                Generate Estimate
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      {isLoading && (
        <div className="mt-8 space-y-6">
          <Card>
            <CardHeader>
              <Skeleton className="h-6 w-1/2" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-4 w-3/4" />
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
               <Skeleton className="h-6 w-1/3" />
            </CardHeader>
            <CardContent className="space-y-2">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
            </CardContent>
          </Card>
        </div>
      )}

      {result && !isLoading && (
        <div className="mt-8 space-y-6">
          <h2 className="text-2xl font-semibold">Estimation Results</h2>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base md:text-xl">
                <CalendarClock /> Estimated Timeline
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-primary md:text-3xl">
                {result.estimatedTimeline}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base md:text-xl">
                <ClipboardList /> Suggested Tasks
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="whitespace-pre-line text-sm text-muted-foreground md:text-base">
                {result.suggestedTasks}
              </p>
            </CardContent>
          </Card>

          {result.potentialRisks && (
            <Card className="border-amber-500/50 bg-amber-500/5">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base text-amber-700 dark:text-amber-500 md:text-xl">
                  <ShieldAlert /> Potential Risks
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="whitespace-pre-line text-sm text-amber-800 dark:text-amber-400 md:text-base">
                  {result.potentialRisks}
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
