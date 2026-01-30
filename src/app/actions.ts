'use server';

import { type AStarWeightingInput } from '@/ai/flows/a-star-weighting';
import { type ExplainPathfindingInput, type ExplainPathfindingOutput } from '@/ai/flows/explain-pathfinding';

let aStarWeighting: ((input: AStarWeightingInput) => Promise<{weight: number}>) | null = null;
let explainPathfinding: ((input: ExplainPathfindingInput) => Promise<ExplainPathfindingOutput>) | null = null;

// Dynamically import AI modules only if API key is available
try {
  const aiModule = require('@/ai/flows/a-star-weighting');
  aStarWeighting = aiModule.aStarWeighting;
} catch (error) {
  console.warn('A* weighting AI module not available:', error);
}

try {
  const explainModule = require('@/ai/flows/explain-pathfinding');
  explainPathfinding = explainModule.explainPathfinding;
} catch (error) {
  console.warn('Explanation AI module not available:', error);
}

export async function getAStarWeight(input: AStarWeightingInput): Promise<number> {
  if (!aStarWeighting) {
    console.warn('A* weighting AI not available, using default weight');
    return 1.5;
  }
  
  try {
    const result = await aStarWeighting(input);
    // Ensure weight is within a reasonable range
    return Math.max(1.0, Math.min(result.weight, 5.0));
  } catch (error) {
    console.error("Error getting A* weight from AI:", error);
    // Return a default weight if the AI call fails
    return 1.5;
  }
}

export async function getPathfindingExplanation(input: ExplainPathfindingInput): Promise<ExplainPathfindingOutput> {
  if (!explainPathfinding) {
    console.warn('Explanation AI not available');
    return {
      summary: "AI explanations require Google Gemini API configuration. The pathfinding visualization will work normally without AI explanations.",
      detailed: {
        steps: [
          "The pathfinding algorithm explored the grid from start to end",
          "It evaluated neighboring cells based on distance and heuristic values",
          "It marked visited cells and tracked the optimal path",
          "Finally, it reconstructed the shortest path from start to end"
        ],
        example: "Pathfinding algorithms like A*, Dijkstra's, and BFS are used in GPS navigation systems, game AI, robotics, and network routing to find optimal paths between locations."
      }
    };
  }
  
  try {
    const result = await explainPathfinding(input);
    return result;
  } catch (error) {
    console.error("Error getting pathfinding explanation from AI:", error);
    return {
      summary: "AI explanations require Google Gemini API configuration. The pathfinding visualization will work normally without AI explanations.",
      detailed: {
        steps: [
          "The pathfinding algorithm explored the grid from start to end",
          "It evaluated neighboring cells based on distance and heuristic values",
          "It marked visited cells and tracked the optimal path",
          "Finally, it reconstructed the shortest path from start to end"
        ],
        example: "Pathfinding algorithms like A*, Dijkstra's, and BFS are used in GPS navigation systems, game AI, robotics, and network routing to find optimal paths between locations."
      }
    };
  }
}
