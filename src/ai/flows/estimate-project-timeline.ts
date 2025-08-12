'use server';

/**
 * @fileOverview AI tool that estimates project completion timelines and suggests tasks based on project details.
 *
 * - estimateProjectTimeline - A function that handles the project timeline estimation process.
 * - EstimateProjectTimelineInput - The input type for the estimateProjectTimeline function.
 * - EstimateProjectTimelineOutput - The return type for the estimateProjectTimeline function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const EstimateProjectTimelineInputSchema = z.object({
  projectDetails: z
    .string()
    .describe('Detailed description of the renovation project, including scope, client requirements, and any specific challenges.'),
  startDate: z.string().describe('The proposed start date for the renovation project (YYYY-MM-DD).'),
  availableResources: z
    .string()
    .describe('List of available resources (e.g., number of workers, equipment) for the project.'),
  pastProjects: z
    .string()
    .optional()
    .describe('Optional details of similar past projects including duration and resources used.'),
});
export type EstimateProjectTimelineInput = z.infer<typeof EstimateProjectTimelineInputSchema>;

const EstimateProjectTimelineOutputSchema = z.object({
  estimatedTimeline: z.string().describe('Estimated project completion timeline in weeks.'),
  suggestedTasks: z.string().describe('List of suggested tasks for the renovation project.'),
  potentialRisks: z
    .string()
    .optional()
    .describe('Optional list of potential risks and mitigation strategies.'),
});
export type EstimateProjectTimelineOutput = z.infer<typeof EstimateProjectTimelineOutputSchema>;

export async function estimateProjectTimeline(input: EstimateProjectTimelineInput): Promise<EstimateProjectTimelineOutput> {
  return estimateProjectTimelineFlow(input);
}

const prompt = ai.definePrompt({
  name: 'estimateProjectTimelinePrompt',
  input: {schema: EstimateProjectTimelineInputSchema},
  output: {schema: EstimateProjectTimelineOutputSchema},
  prompt: `You are an expert project manager specializing in renovation projects. Your goal is to estimate the project completion timeline and suggest tasks based on the project details provided.

  Project Details: {{{projectDetails}}}
  Start Date: {{{startDate}}}
  Available Resources: {{{availableResources}}}
  Past Projects: {{{pastProjects}}}

  Based on the above information, estimate the project completion timeline in weeks and suggest a list of tasks for the renovation project. Also, provide a list of potential risks and mitigation strategies.
  The timeline should be as accurate as possible. The risk assessment should consider potential issues and plans to resolve them.

  Ensure to output your response in a JSON format. The JSON format must adhere to the output schema of this prompt.`, 
});

const estimateProjectTimelineFlow = ai.defineFlow(
  {
    name: 'estimateProjectTimelineFlow',
    inputSchema: EstimateProjectTimelineInputSchema,
    outputSchema: EstimateProjectTimelineOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
