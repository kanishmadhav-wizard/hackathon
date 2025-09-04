
'use server';

/**
 * @fileOverview Suggests a fair resale price for tickets based on the original price and upcoming demand.
 *
 * - suggestFairResalePrice - A function that suggests a fair resale price for a ticket.
 * - SuggestFairResalePriceInput - The input type for the suggestFairResalePrice function.
 * - SuggestFairResalePriceOutput - The return type for the suggestFairResalePrice function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestFairResalePriceInputSchema = z.object({
  originalPrice: z.number().describe('The original price of the ticket.'),
  upcomingDemand: z
    .string()
    .describe(
      'A description of the upcoming demand for the event the ticket is for.'
    ),
});
export type SuggestFairResalePriceInput = z.infer<
  typeof SuggestFairResalePriceInputSchema
>;

const SuggestFairResalePriceOutputSchema = z.object({
  suggestedPrice: z
    .number()
    .describe('The suggested resale price for the ticket.'),
  reasoning: z
    .string()
    .describe(
      'The reasoning behind the suggested price, including factors considered.'
    ),
});
export type SuggestFairResalePriceOutput = z.infer<
  typeof SuggestFairResalePriceOutputSchema
>;

const prompt = ai.definePrompt({
  name: 'suggestFairResalePricePrompt',
  input: {schema: SuggestFairResalePriceInputSchema},
  output: {schema: SuggestFairResalePriceOutputSchema},
  prompt: `You are an expert ticket resale pricing advisor.

  Given the original price of the ticket and a description of the upcoming demand, suggest a fair resale price.

  Original Price: {{{originalPrice}}}
  Upcoming Demand: {{{upcomingDemand}}}

  Consider factors such as the event date, seat location, and overall demand when suggesting the price.

  Provide a suggested price and a brief explanation of your reasoning.
  `,
});

const suggestFairResalePriceFlow = ai.defineFlow(
  {
    name: 'suggestFairResalePriceFlow',
    inputSchema: SuggestFairResalePriceInputSchema,
    outputSchema: SuggestFairResalePriceOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);


export async function suggestFairResalePrice(
  input: SuggestFairResalePriceInput
): Promise<SuggestFairResalePriceOutput> {
  return suggestFairResalePriceFlow(input);
}
