import type { Node, Grid } from './types';

export const createNode = (row: number, col: number): Node => {
  return {
    row,
    col,
    isStart: false,
    isEnd: false,
    isWall: false,
    isVisited: false,
    isPath: false,
    distance: Infinity,
    f: Infinity,
    g: Infinity,
    h: Infinity,
    previousNode: null,
  };
};

export const createGrid = (rows: number, cols: number): Grid => {
  const grid: Grid = [];
  for (let row = 0; row < rows; row++) {
    const currentRow: Node[] = [];
    for (let col = 0; col < cols; col++) {
      currentRow.push(createNode(row, col));
    }
    grid.push(currentRow);
  }
  return grid;
};

export const createInitialGrid = (rows: number, cols: number): { grid: Grid; startNode: Node; endNode: Node } => {
  const grid = createGrid(rows, cols);
  
  const startRow = Math.floor(rows / 2);
  const startCol = Math.floor(cols / 4);
  const endRow = Math.floor(rows / 2);
  const endCol = Math.floor(cols * 3 / 4);

  const startNode = grid[startRow][startCol];
  startNode.isStart = true;
  startNode.distance = 0;
  startNode.g = 0;

  const endNode = grid[endRow][endCol];
  endNode.isEnd = true;

  return { grid, startNode, endNode };
};

export const getNeighbors = (node: Node, grid: Grid): Node[] => {
  const neighbors: Node[] = [];
  const { row, col } = node;
  if (row > 0) neighbors.push(grid[row - 1][col]);
  if (row < grid.length - 1) neighbors.push(grid[row + 1][col]);
  if (col > 0) neighbors.push(grid[row][col - 1]);
  if (col < grid[0].length - 1) neighbors.push(grid[row][col + 1]);
  return neighbors.filter(neighbor => !neighbor.isWall);
};

export const getNodesInShortestPathOrder = (endNode: Node): Node[] => {
  const nodesInShortestPathOrder: Node[] = [];
  let currentNode: Node | null = endNode;
  while (currentNode !== null) {
    nodesInShortestPathOrder.unshift(currentNode);
    currentNode = currentNode.previousNode;
  }
  return nodesInShortestPathOrder;
}
