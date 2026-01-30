import type { Node, Grid } from '../types';
import { getNeighbors, getNodesInShortestPathOrder } from '../pathfinding-helpers';

export function bfs(grid: Grid, startNode: Node, endNode: Node) {
  const visitedNodesInOrder: Node[] = [];
  const queue: Node[] = [startNode];
  startNode.isVisited = true;

  while (queue.length > 0) {
    const currentNode = queue.shift()!;
    visitedNodesInOrder.push(currentNode);

    if (currentNode === endNode) {
      return { visitedNodesInOrder, nodesInShortestPathOrder: getNodesInShortestPathOrder(endNode) };
    }

    const neighbors = getNeighbors(currentNode, grid);
    for (const neighbor of neighbors) {
      if (!neighbor.isVisited) {
        neighbor.isVisited = true;
        neighbor.previousNode = currentNode;
        queue.push(neighbor);
      }
    }
  }

  return { visitedNodesInOrder, nodesInShortestPathOrder: [] };
}
