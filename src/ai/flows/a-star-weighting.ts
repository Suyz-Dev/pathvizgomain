// Implements the A* search weighting selection flow.

'use server';

/**
 * @fileOverview Dynamically selects the proper weighting for the A* search algorithm based on grid characteristics.
 *
 * - aStarWeighting - A function that determines the optimal weighting for A*.
 * - AStarWeightingInput - The input type for the aStarWeighting function, representing grid characteristics.
 * - AStarWeightingOutput - The return type for the aStarWeighting function, providing the selected weight.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AStarWeightingInputSchema = z.object({
  gridSize: z.number().describe('The size of the grid (e.g., 10 for a 10x10 grid).'),
  obstacleDensity: z
    .number()
    .describe('The density of obstacles on the grid (0 to 1, e.g., 0.3 for 30% obstacle density).'),
  startEndProximity: z
    .number()
    .describe(
      'A numerical value representing the proximity of the start and end points (e.g., Manhattan distance).' + 
      'Higher values indicate greater separation.'
    ),
});
export type AStarWeightingInput = z.infer<typeof AStarWeightingInputSchema>;

const AStarWeightingOutputSchema = z.object({
  weight: z
    .number()
    .describe(
      'The selected weight for the A* search algorithm.  A higher weight increases the importance of the heuristic estimate,' +
      'potentially leading to faster search but possibly suboptimal paths.'
    ),
});
export type AStarWeightingOutput = z.infer<typeof AStarWeightingOutputSchema>;

export async function aStarWeighting(input: AStarWeightingInput): Promise<AStarWeightingOutput> {
  return aStarWeightingFlow(input);
}

const aStarWeightingPrompt = ai.definePrompt({
  name: 'aStarWeightingPrompt',
  input: {schema: AStarWeightingInputSchema},
  output: {schema: AStarWeightingOutputSchema},
  prompt: `You are an expert in pathfinding algorithms, specifically A* search. Your task is to determine the optimal weighting factor for the heuristic function in A*,
based on the characteristics of the grid. The goal is to minimize the number of explored cells while still finding a near-optimal path.

Here are the grid characteristics:
- Grid Size: {{{gridSize}}}
- Obstacle Density: {{{obstacleDensity}}}
- Start/End Point Proximity: {{{startEndProximity}}}

Consider the following:
- Larger grids might benefit from a slightly higher weight to guide the search more effectively.
- Higher obstacle densities generally require a lower weight to explore more thoroughly and avoid getting stuck.
- Greater start/end point proximity allows for a higher weight, as the heuristic is more likely to be accurate.

Based on these factors, provide a weight value between 1.0 and 3.0 (inclusive). A weight of 1.0 means the heuristic is considered as important as the actual cost from the start node, while a weight of 3.0 makes the heuristic much more important.

Weight:`,
});

const aStarWeightingFlow = ai.defineFlow(
  {
    name: 'aStarWeightingFlow',
    inputSchema: AStarWeightingInputSchema,
    outputSchema: AStarWeightingOutputSchema,
  },
  async input => {
    const {output} = await aStarWeightingPrompt(input);
    return output!;
  }
);
