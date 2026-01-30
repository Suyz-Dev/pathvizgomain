import type { Node, Grid } from '../types';
import { getNodesInShortestPathOrder } from '../pathfinding-helpers';

function heuristic(nodeA: Node, nodeB: Node) {
  const dx = Math.abs(nodeA.col - nodeB.col);
  const dy = Math.abs(nodeA.row - nodeB.row);
  return dx + dy; // Manhattan distance
}

export function aStar(grid: Grid, startNode: Node, endNode: Node, weight: number) {
  const openSet: Node[] = [startNode];
  const closedSet: Node[] = [];
  const visitedNodesInOrder: Node[] = [];

  startNode.g = 0;
  startNode.h = heuristic(startNode, endNode);
  startNode.f = startNode.g + startNode.h * weight;

  while (openSet.length > 0) {
    let lowestIndex = 0;
    for (let i = 0; i < openSet.length; i++) {
      if (openSet[i].f < openSet[lowestIndex].f) {
        lowestIndex = i;
      }
    }
    const currentNode = openSet[lowestIndex];
    visitedNodesInOrder.push(currentNode);

    if (currentNode === endNode) {
      return { visitedNodesInOrder, nodesInShortestPathOrder: getNodesInShortestPathOrder(endNode) };
    }

    openSet.splice(lowestIndex, 1);
    closedSet.push(currentNode);
    currentNode.isVisited = true;

    const neighbors = getNeighbors(currentNode, grid);
    for (const neighbor of neighbors) {
      if (closedSet.includes(neighbor) || neighbor.isWall) {
        continue;
      }

      const tempG = currentNode.g + 1;

      let newPath = false;
      if (openSet.includes(neighbor)) {
        if (tempG < neighbor.g) {
          neighbor.g = tempG;
          newPath = true;
        }
      } else {
        neighbor.g = tempG;
        newPath = true;
        openSet.push(neighbor);
      }

      if (newPath) {
        neighbor.h = heuristic(neighbor, endNode);
        neighbor.f = neighbor.g + neighbor.h * weight;
        neighbor.previousNode = currentNode;
      }
    }
  }

  return { visitedNodesInOrder, nodesInShortestPathOrder: [] };
}

function getNeighbors(node: Node, grid: Grid): Node[] {
    const neighbors: Node[] = [];
    const { col, row } = node;
    if (row > 0) neighbors.push(grid[row - 1][col]);
    if (row < grid.length - 1) neighbors.push(grid[row + 1][col]);
    if (col > 0) neighbors.push(grid[row][col - 1]);
    if (col < grid[0].length - 1) neighbors.push(grid[row][col + 1]);
    return neighbors;
}
