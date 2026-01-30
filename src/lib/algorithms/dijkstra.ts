import type { Node, Grid } from '../types';
import { getNeighbors, getNodesInShortestPathOrder } from '../pathfinding-helpers';

function getAllNodes(grid: Grid): Node[] {
  const nodes: Node[] = [];
  for (const row of grid) {
    for (const node of row) {
      nodes.push(node);
    }
  }
  return nodes;
}

function sortNodesByDistance(unvisitedNodes: Node[]) {
  unvisitedNodes.sort((nodeA, nodeB) => nodeA.distance - nodeB.distance);
}

function updateUnvisitedNeighbors(node: Node, grid: Grid) {
  const unvisitedNeighbors = getNeighbors(node, grid).filter(
    neighbor => !neighbor.isVisited,
  );
  for (const neighbor of unvisitedNeighbors) {
    neighbor.distance = node.distance + 1;
    neighbor.previousNode = node;
  }
}

export function dijkstra(grid: Grid, startNode: Node, endNode: Node) {
  const visitedNodesInOrder: Node[] = [];
  startNode.distance = 0;
  const unvisitedNodes = getAllNodes(grid);

  while (unvisitedNodes.length > 0) {
    sortNodesByDistance(unvisitedNodes);
    const closestNode = unvisitedNodes.shift();

    if (!closestNode || closestNode.isWall) continue;
    if (closestNode.distance === Infinity) return { visitedNodesInOrder, nodesInShortestPathOrder: [] };

    closestNode.isVisited = true;
    visitedNodesInOrder.push(closestNode);
    if (closestNode === endNode) return { visitedNodesInOrder, nodesInShortestPathOrder: getNodesInShortestPathOrder(endNode) };
    updateUnvisitedNeighbors(closestNode, grid);
  }

  return { visitedNodesInOrder, nodesInShortestPathOrder: [] };
}
