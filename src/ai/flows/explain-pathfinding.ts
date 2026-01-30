'use server';

/**
 * @fileOverview Explains a pathfinding algorithm's execution.
 *
 * - explainPathfinding - A function that generates an explanation.
 * - ExplainPathfindingInput - The input type for the function.
 * - ExplainPathfindingOutput - The return type for the function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ExplainPathfindingInputSchema = z.object({
  algorithm: z.string().describe('The pathfinding algorithm used (e.g., "A* Search", "Dijkstra\'s").'),
  gridSize: z.number().describe('The total number of nodes in the grid.'),
  obstacleDensity: z
    .number()
    .describe('The percentage of wall obstacles in the grid (0 to 1).'),
  pathLength: z.number().describe('The length of the found path. 0 if no path was found.'),
  visitedCount: z.number().describe('The number of nodes visited by the algorithm.'),
  wasPathFound: z.boolean().describe('Whether a path was found or not.'),
});
export type ExplainPathfindingInput = z.infer<typeof ExplainPathfindingInputSchema>;

const DetailedExplanationSchema = z.object({
    steps: z.array(z.string()).describe("A step-by-step breakdown of the algorithm's process during this execution."),
    example: z.string().describe("A practical, real-world example of where this algorithm is used.")
});

const ExplainPathfindingOutputSchema = z.object({
  summary: z.string().describe('A very concise, one-paragraph summary of what the algorithm did.'),
  detailed: DetailedExplanationSchema.describe("A detailed explanation including step-by-step process and a real-world example.")
});
export type ExplainPathfindingOutput = z.infer<typeof ExplainPathfindingOutputSchema>;

export async function explainPathfinding(input: ExplainPathfindingInput): Promise<ExplainPathfindingOutput> {
  return explainPathfindingFlow(input);
}

const prompt = ai.definePrompt({
  name: 'explainPathfindingPrompt',
  input: {schema: ExplainPathfindingInputSchema},
  output: {schema: ExplainPathfindingOutputSchema},
  prompt: `You are an AI assistant that explains pathfinding algorithms to beginners.
Given the following data about a pathfinding execution, provide a two-part explanation: a concise summary and a detailed breakdown.
Format your entire response as a JSON object that matches the output schema.

- Algorithm: {{{algorithm}}}
- Grid Size: {{{gridSize}}}
- Obstacle Density: {{obstacleDensity}}
{{#if wasPathFound}}
- Path Found: Yes
- Path Length: {{{pathLength}}}
- Cells Explored: {{{visitedCount}}}
{{else}}
- Path Found: No
- Cells Explored: {{{visitedCount}}}
{{/if}}

1.  **Summary**: Write a very concise, one-paragraph summary (2-3 sentences) of how the '{{{algorithm}}}' algorithm worked on this grid.
2.  **Detailed Explanation**:
    *   **steps**: Provide a step-by-step breakdown of the algorithm's process. Use 3-5 numbered steps.
    *   **example**: Give one practical, real-world example of where this algorithm is used.

**Algorithm-specific instructions for the explanation:**
- If the algorithm is "A* Search", mention that it uses a 'heuristic' (a smart guess) to prioritize searching towards the goal, making it efficient. For the example, use GPS navigation.
- If it's "Dijkstra's", explain that it explores outwards from the start, always checking the closest unvisited cell, guaranteeing the shortest path. For the example, use network routing protocols.
- If it's "Breadth-First", explain that it explores all neighbors at the current depth before moving on, like ripples in water, making it good for finding the shortest path in terms of number of steps. For the example, use social network analysis to find connections.

If no path was found, explain that this happened because the end point was completely blocked off by walls.
`,
});

const explainPathfindingFlow = ai.defineFlow(
  {
    name: 'explainPathfindingFlow',
    inputSchema: ExplainPathfindingInputSchema,
    outputSchema: ExplainPathfindingOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
