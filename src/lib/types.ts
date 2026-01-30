export type Algorithm = "dijkstra" | "a-star" | "bfs";
export type Tool = "start" | "end" | "wall" | "eraser";
export type Speed = "fast" | "medium" | "slow";

export interface Node {
  row: number;
  col: number;
  isStart: boolean;
  isEnd: boolean;
  isWall: boolean;
  isVisited: boolean;
  isPath: boolean;
  distance: number;
  // For A*
  f: number;
  g: number;
  h: number;
  previousNode: Node | null;
}

export type Grid = Node[][];

export interface ComparisonResult {
    algorithm: Algorithm;
    pathLength: number;
    visitedCount: number;
}
