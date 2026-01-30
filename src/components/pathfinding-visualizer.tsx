'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Play, Pause, StepForward, StepBack, Flag, BrickWall, Eraser, ChevronsRight, Loader2, Gauge, Sparkles, Activity } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Node, Grid, Algorithm, Tool, Speed, ComparisonResult } from '@/lib/types';
import { createInitialGrid, createNode } from '@/lib/pathfinding-helpers';
import { dijkstra } from '@/lib/algorithms/dijkstra';
import { aStar } from '@/lib/algorithms/a-star';
import { bfs } from '@/lib/algorithms/bfs';
import { getAStarWeight, getPathfindingExplanation } from '@/app/actions';
import type { ExplainPathfindingOutput } from '@/ai/flows/explain-pathfinding';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardFooter, CardDescription } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { useToast } from '@/hooks/use-toast';
import { Separator } from './ui/separator';
import { ComparativeAnalysis } from './comparative-analysis';

const GRID_ROWS = 21;
const GRID_COLS = 41;

const SPEED_SETTINGS = {
  fast: { search: 5, path: 25 },
  medium: { search: 10, path: 50 },
  slow: { search: 50, path: 100 },
};

type VisualizationState = 'idle' | 'running' | 'paused' | 'finished';

const PathfindingVisualizer = () => {
  const [grid, setGrid] = useState<Grid>([]);
  const [startNode, setStartNode] = useState<Node | null>(null);
  const [endNode, setEndNode] = useState<Node | null>(null);
  const [isMousePressed, setIsMousePressed] = useState(false);
  const [vizState, setVizState] = useState<VisualizationState>('idle');
  const [algorithm, setAlgorithm] = useState<Algorithm>('a-star');
  const [lastRunAlgorithm, setLastRunAlgorithm] = useState<Algorithm | null>(null);
  const [tool, setTool] = useState<Tool>('wall');
  const [speed, setSpeed] = useState<Speed>('medium');
  const [pathLength, setPathLength] = useState(0);
  const [visitedCount, setVisitedCount] = useState(0);
  const [isGeneratingWeight, setIsGeneratingWeight] = useState(false);
  const { toast } = useToast();

  const [visitedNodes, setVisitedNodes] = useState<Node[]>([]);
  const [pathNodes, setPathNodes] = useState<Node[]>([]);
  const [currentStep, setCurrentStep] = useState(0);
  const [explanation, setExplanation] = useState<ExplainPathfindingOutput | null>(null);
  const [isGeneratingExplanation, setIsGeneratingExplanation] = useState(false);
  const [isDetailedExplanationVisible, setIsDetailedExplanationVisible] = useState(false);
  
  const [comparisonResults, setComparisonResults] = useState<ComparisonResult[]>([]);
  const [isComparing, setIsComparing] = useState(false);

  const initGrid = useCallback(() => {
    const { grid: newGrid, startNode: newStartNode, endNode: newEndNode } = createInitialGrid(GRID_ROWS, GRID_COLS);
    setGrid(newGrid);
    setStartNode(newStartNode);
    setEndNode(newEndNode);
    setPathLength(0);
    setVisitedCount(0);
    setVizState('idle');
    setCurrentStep(0);
    setVisitedNodes([]);
    setPathNodes([]);
    setExplanation(null);
    setIsGeneratingExplanation(false);
    setIsDetailedExplanationVisible(false);
    setComparisonResults([]);
    setIsComparing(false);
    setLastRunAlgorithm(null);
  }, []);

  useEffect(() => {
    initGrid();
  }, [initGrid]);

  const clearGrid = useCallback(() => {
    if (vizState === 'running') return;
    initGrid();
  }, [initGrid, vizState]);

  const clearPath = useCallback(() => {
    if (vizState === 'running') return;
    setVizState('idle');
    setCurrentStep(0);
    setVisitedNodes([]);
    setPathNodes([]);
    setPathLength(0);
    setVisitedCount(0);
    setExplanation(null);
    setIsDetailedExplanationVisible(false);
    setComparisonResults([]);
    setIsComparing(false);
    setLastRunAlgorithm(null);
    const newGrid = grid.map(row =>
      row.map(node => ({
        ...createNode(node.row, node.col),
        isWall: node.isWall,
      }))
    );
    if (startNode) {
      newGrid[startNode.row][startNode.col].isStart = true;
      newGrid[startNode.row][startNode.col].distance = 0;
      newGrid[startNode.row][startNode.col].g = 0;
    }
    if (endNode) {
        newGrid[endNode.row][endNode.col].isEnd = true;
    }
    setGrid(newGrid);
  }, [grid, vizState, startNode, endNode]);
  
  const handleMouseDown = (row: number, col: number) => {
    if (vizState === 'running' || vizState === 'paused') return;
    setIsMousePressed(true);
    updateNode(row, col, tool);
  };

  const handleMouseEnter = (row: number, col: number) => {
    if (!isMousePressed || vizState === 'running' || vizState === 'paused') return;
    if (tool === 'wall' || tool === 'eraser') {
      updateNode(row, col, tool);
    }
  };

  const handleMouseUp = () => {
    setIsMousePressed(false);
  };
  
  const updateNode = (row: number, col: number, currentTool: Tool) => {
    const newGrid = [...grid];
    const node = newGrid[row][col];
    
    if (node.isStart || node.isEnd) return;

    let newStart = startNode;
    let newEnd = endNode;
    
    const resetNode = (n: Node) => ({ ...createNode(n.row, n.col), isWall: n.isWall });

    if(currentTool === 'start') {
        if(startNode) newGrid[startNode.row][startNode.col] = resetNode(startNode);
        node.isStart = true;
        node.isWall = false;
        newStart = node;
    } else if (currentTool === 'end') {
        if(endNode) newGrid[endNode.row][endNode.col] = resetNode(endNode);
        node.isEnd = true;
        node.isWall = false;
        newEnd = node;
    } else if (currentTool === 'wall') {
        node.isWall = true;
    } else if (currentTool === 'eraser') {
        node.isWall = false;
    }

    setGrid(newGrid);
    setStartNode(newStart);
    setEndNode(newEnd);
  };

  const startVisualization = async () => {
    if ((vizState !== 'idle' && vizState !== 'finished') || !startNode || !endNode) return;
    
    clearPath();
    setLastRunAlgorithm(algorithm);
    
    setTimeout(async () => {
      const gridToVisualize = grid.map(row => row.map(node => ({...node, previousNode: null})));
      const start = gridToVisualize[startNode.row][startNode.col];
      const end = gridToVisualize[endNode.row][endNode.col];
      
      let result;
      let aStarGrid: Grid | null = null;
      
      if (algorithm === 'dijkstra') {
        result = dijkstra(gridToVisualize, start, end);
      } else if (algorithm === 'a-star') {
        setIsGeneratingWeight(true);
        const wallCount = grid.flat().filter(node => node.isWall).length;
        const weight = await getAStarWeight({
          gridSize: GRID_ROWS * GRID_COLS,
          obstacleDensity: wallCount / (GRID_ROWS * GRID_COLS),
          startEndProximity: Math.abs(start.row - end.row) + Math.abs(start.col - end.col)
        });
        toast({ title: "A* Weight Selected", description: `AI chose a weight of ${weight.toFixed(2)}.` });
        setIsGeneratingWeight(false);
        result = aStar(gridToVisualize, start, end, weight);
        aStarGrid = gridToVisualize;
      } else { // bfs
        result = bfs(gridToVisualize, start, end);
      }
      
      const { visitedNodesInOrder, nodesInShortestPathOrder } = result;

      // Update grid with A* values if necessary for tooltips
      if (aStarGrid) {
          setGrid(aStarGrid);
      }

      setVisitedNodes(visitedNodesInOrder);
      setPathNodes(nodesInShortestPathOrder);
      setVisitedCount(visitedNodesInOrder.length);
      setPathLength(nodesInShortestPathOrder.length);
      setCurrentStep(0);
      
      if (nodesInShortestPathOrder.length === 0 && visitedNodesInOrder.length > 1) {
        toast({
          variant: "destructive",
          title: "No Path Found",
          description: "A path from the start to the end node could not be found.",
        })
      }
      setVizState('running');
      
    }, 50);
  };
  
  const runComparativeAnalysis = useCallback(async () => {
    if (!startNode || !endNode) return;
    setIsComparing(true);
    
    const copyGridForAlgo = () => grid.map(row => row.map(node => ({ ...createNode(node.row, node.col), isWall: node.isWall })));

    const algorithmsToCompare: Algorithm[] = ['dijkstra', 'a-star', 'bfs'];
    const results: ComparisonResult[] = [];

    for (const algo of algorithmsToCompare) {
        const tempGrid = copyGridForAlgo();
        const tempStart = tempGrid[startNode.row][startNode.col];
        tempStart.isStart = true;
        const tempEnd = tempGrid[endNode.row][endNode.col];
        tempEnd.isEnd = true;
        let result;

        if (algo === 'dijkstra') {
            result = dijkstra(tempGrid, tempStart, tempEnd);
        } else if (algo === 'a-star') {
            result = aStar(tempGrid, tempStart, tempEnd, 1.5);
        } else { // bfs
            result = bfs(tempGrid, tempStart, tempEnd);
        }

        results.push({
            algorithm: algo,
            pathLength: result.nodesInShortestPathOrder.length,
            visitedCount: result.visitedNodesInOrder.length,
        });
    }

    results.sort((a, b) => a.visitedCount - b.visitedCount);
    setComparisonResults(results);
    setIsComparing(false);

  }, [grid, startNode, endNode]);

  useEffect(() => {
    if (vizState !== 'running') {
        if (vizState === 'finished') {
          const getExplanation = async () => {
              if (!startNode || !endNode || !lastRunAlgorithm) return;
              setIsGeneratingExplanation(true);
              setIsDetailedExplanationVisible(false);
              const wallCount = grid.flat().filter(node => node.isWall).length;
              const algoName = lastRunAlgorithm === 'a-star' ? 'A* Search' : lastRunAlgorithm === 'dijkstra' ? "Dijkstra's" : "Breadth-First";

              const explanationObject = await getPathfindingExplanation({
                  algorithm: algoName,
                  gridSize: GRID_ROWS * GRID_COLS,
                  obstacleDensity: wallCount / (GRID_ROWS * GRID_COLS),
                  pathLength: pathNodes.length,
                  visitedCount: visitedNodes.length,
                  wasPathFound: pathNodes.length > 0,
              });
              setExplanation(explanationObject);
              setIsGeneratingExplanation(false);
          };
          
          if (!explanation && !isGeneratingExplanation) {
            getExplanation();
          }

          if(comparisonResults.length === 0 && !isComparing) {
              runComparativeAnalysis();
          }
        }
        return;
    }
    const totalAnimationSteps = visitedNodes.length + pathNodes.length;
    if (currentStep >= totalAnimationSteps) {
        setVizState('finished');
        return;
    }

    const isSearching = currentStep < visitedNodes.length;
    const delay = isSearching ? SPEED_SETTINGS[speed].search : SPEED_SETTINGS[speed].path;

    const timer = setTimeout(() => {
        const node = isSearching ? visitedNodes[currentStep] : pathNodes[currentStep - visitedNodes.length];
        
        setGrid(prevGrid => {
            const newGrid = prevGrid.slice();
            const newNode = { ...newGrid[node.row][node.col]};
            if (isSearching) {
                newNode.isVisited = true;
            } else {
                newNode.isPath = true;
            }
            newGrid[node.row][node.col] = newNode;
            return newGrid;
        });
        setCurrentStep(step => step + 1);
    }, delay);

    return () => clearTimeout(timer);
  }, [vizState, currentStep, speed, visitedNodes, pathNodes, setGrid, setVizState, grid, lastRunAlgorithm, startNode, endNode, explanation, isGeneratingExplanation, comparisonResults.length, isComparing, runComparativeAnalysis]);

  const handleStep = (direction: 'forward' | 'backward') => {
    if (vizState !== 'paused') return;

    const totalAnimationSteps = visitedNodes.length + pathNodes.length;
    let nextStep: number;
    if (direction === 'forward') {
        if (currentStep >= totalAnimationSteps) return;
        nextStep = currentStep + 1;
    } else { // backward
        if (currentStep <= 0) return;
        nextStep = currentStep - 1;
    }

    setGrid(prevGrid => {
      const gridToUpdate = prevGrid.slice();
      const stepToModify = direction === 'forward' ? currentStep : nextStep;
      const isSearchPhase = stepToModify < visitedNodes.length;
      const node = isSearchPhase ? visitedNodes[stepToModify] : pathNodes[stepToModify - visitedNodes.length];

      if (!node) return gridToUpdate;
      
      const newNode = { ...gridToUpdate[node.row][node.col] };

      if (isSearchPhase) {
          newNode.isVisited = direction === 'forward';
      } else {
          newNode.isPath = direction === 'forward';
      }
      gridToUpdate[node.row][node.col] = newNode;
      
      return gridToUpdate;
    });
    
    setCurrentStep(nextStep);
  };
  
  const toolIcons: Record<Tool, React.ReactNode> = {
    start: <Play className="h-4 w-4" />,
    end: <Flag className="h-4 w-4" />,
    wall: <BrickWall className="h-4 w-4" />,
    eraser: <Eraser className="h-4 w-4" />,
  };
  
  const tooltips: Record<Tool, string> = {
      start: 'Place Start Node',
      end: 'Place End Node',
      wall: 'Draw Walls',
      eraser: 'Erase Walls'
  }

  const memoizedGrid = useMemo(() => (
    <div
      className="grid gap-px bg-border"
      style={{ gridTemplateColumns: `repeat(${GRID_COLS}, minmax(0, 1fr))` }}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
    >
      {grid.map((row, rowIdx) =>
        row.map((node, nodeIdx) => (
            <TooltipProvider key={`${rowIdx}-${nodeIdx}`} delayDuration={100}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <div
                    id={`node-${rowIdx}-${nodeIdx}`}
                    className={cn(
                      "aspect-square transition-colors duration-300",
                      node.isStart ? 'bg-green-500' :
                      node.isEnd ? 'bg-red-500' :
                      node.isPath ? 'node-path bg-accent' :
                      node.isVisited ? 'node-visited bg-primary/80' :
                      node.isWall ? 'node-wall bg-foreground' :
                      'bg-card hover:bg-secondary',
                    )}
                    onMouseDown={() => handleMouseDown(rowIdx, nodeIdx)}
                    onMouseEnter={() => handleMouseEnter(rowIdx, nodeIdx)}
                  >
                    {node.isStart && <Play className="text-white h-full w-full p-0.5" />}
                    {node.isEnd && <Flag className="text-white h-full w-full p-0.5" />}
                  </div>
                </TooltipTrigger>
                {lastRunAlgorithm === 'a-star' && node.g !== Infinity && (
                  <TooltipContent>
                    <div className="text-xs space-y-1">
                      <p>G: <span className="font-bold">{node.g}</span> (from start)</p>
                      <p>H: <span className="font-bold">{Math.round(node.h)}</span> (to end)</p>
                      <p>F: <span className="font-bold">{Math.round(node.f)}</span> (total)</p>
                    </div>
                  </TooltipContent>
                )}
              </Tooltip>
            </TooltipProvider>
        ))
      )}
    </div>
  ), [grid, handleMouseDown, handleMouseEnter, handleMouseUp, lastRunAlgorithm]);


  return (
    <div className="w-full max-w-7xl mx-auto flex flex-col items-center py-4 md:py-8 px-4">
      <h1 className="text-4xl md:text-5xl font-bold text-center mb-1 bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
        Pathfinding Visualizer
      </h1>
      <p className="text-muted-foreground text-center mb-6 max-w-2xl">
        Choose an algorithm, create your maze, and watch the magic happen. Compare Dijkstra, A* (with AI-powered weighting), and BFS to see which finds the best path.
      </p>

      <Card className="w-full shadow-lg mb-6">
        <div className="p-4 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex flex-col sm:flex-row items-center gap-4 w-full md:w-auto">
            <Select onValueChange={(value: Algorithm) => setAlgorithm(value)} defaultValue={algorithm} disabled={vizState === 'running' || vizState === 'paused'}>
              <SelectTrigger className="w-full sm:w-[180px]">
                <SelectValue placeholder="Select Algorithm" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="dijkstra">Dijkstra's</SelectItem>
                <SelectItem value="a-star">A* Search</SelectItem>
                <SelectItem value="bfs">Breadth-First</SelectItem>
              </SelectContent>
            </Select>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" disabled={vizState === 'running' || vizState === 'paused'} className="w-full sm:w-auto">
                  <Gauge className="mr-2 h-4 w-4" />
                  {speed.charAt(0).toUpperCase() + speed.slice(1)}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56">
                <DropdownMenuLabel>Animation Speed</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuRadioGroup value={speed} onValueChange={(value) => setSpeed(value as Speed)}>
                  <DropdownMenuRadioItem value="fast">Fast</DropdownMenuRadioItem>
                  <DropdownMenuRadioItem value="medium">Medium</DropdownMenuRadioItem>
                  <DropdownMenuRadioItem value="slow">Slow</DropdownMenuRadioItem>
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenu>

            <Separator orientation="vertical" className="hidden sm:block h-10" />
            <Separator orientation="horizontal" className="sm:hidden w-full" />
            
            <TooltipProvider>
              <div className="flex items-center gap-2">
                {(Object.keys(toolIcons) as Tool[]).map((toolKey) => (
                  <Tooltip key={toolKey}>
                    <TooltipTrigger asChild>
                      <Button
                        variant={tool === toolKey ? 'default' : 'outline'}
                        size="icon"
                        onClick={() => setTool(toolKey)}
                        disabled={vizState === 'running' || vizState === 'paused'}
                        className={cn('transition-all', tool === toolKey && 'ring-2 ring-primary-focus')}
                      >
                        {toolIcons[toolKey]}
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>{tooltips[toolKey]}</p>
                    </TooltipContent>
                  </Tooltip>
                ))}
              </div>
            </TooltipProvider>

          </div>

          <div className="flex-grow hidden md:block"></div>

          <div className="flex flex-col sm:flex-row items-center gap-4 w-full md:w-auto">
            <Button onClick={clearGrid} variant="outline" disabled={vizState === 'running'} className="w-full sm:w-auto">Clear Board</Button>
            <Button onClick={clearPath} variant="outline" disabled={vizState === 'running'} className="w-full sm:w-auto">Clear Path</Button>
            
            <TooltipProvider>
              <div className="flex items-center gap-1 rounded-md border p-1">
                <Tooltip>
                    <TooltipTrigger asChild>
                        <Button onClick={() => handleStep('backward')} variant="ghost" size="icon" disabled={vizState !== 'paused' || currentStep === 0}>
                            <StepBack className="h-4 w-4" />
                        </Button>
                    </TooltipTrigger>
                    <TooltipContent><p>Step Backward</p></TooltipContent>
                </Tooltip>
                
                {vizState === 'running' ? (
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <Button onClick={() => setVizState('paused')} variant="ghost" size="icon">
                                <Pause className="h-4 w-4" />
                            </Button>
                        </TooltipTrigger>
                        <TooltipContent><p>Pause</p></TooltipContent>
                    </Tooltip>
                ) : (
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <Button onClick={() => setVizState('running')} variant="ghost" size="icon" disabled={vizState !== 'paused'}>
                                <Play className="h-4 w-4" />
                            </Button>
                        </TooltipTrigger>
                        <TooltipContent><p>Resume</p></TooltipContent>
                    </Tooltip>
                )}
                
                <Tooltip>
                    <TooltipTrigger asChild>
                        <Button onClick={() => handleStep('forward')} variant="ghost" size="icon" disabled={vizState !== 'paused' || currentStep >= visitedNodes.length + pathNodes.length}>
                            <StepForward className="h-4 w-4" />
                        </Button>
                    </TooltipTrigger>
                    <TooltipContent><p>Step Forward</p></TooltipContent>
                </Tooltip>
              </div>
            </TooltipProvider>

            <Button onClick={startVisualization} disabled={vizState === 'running' || vizState === 'paused'} className="w-full sm:w-auto font-bold">
              {isGeneratingWeight ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <ChevronsRight className="mr-2 h-4 w-4" />}
              Visualize {algorithm.replace('-', ' ')}
            </Button>
          </div>
        </div>
      </Card>
      
      <div className='flex flex-col md:flex-row gap-6 w-full items-start'>
          <div className='flex-grow w-full'>
              {memoizedGrid}
          </div>
          <div className='w-full md:w-80 flex-shrink-0'>
              <Card className="shadow-lg">
                  <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Activity className="h-5 w-5 text-primary"/>
                        Metrics
                      </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                      <div className="flex justify-between items-center">
                          <span className="text-muted-foreground">Path Length:</span>
                          <span className="font-bold text-lg">{pathLength}</span>
                      </div>
                      <div className="flex justify-between items-center">
                          <span className="text-muted-foreground">Visited Cells:</span>
                          <span className="font-bold text-lg">{visitedCount}</span>
                      </div>
                  </CardContent>
              </Card>
              <Card className="shadow-lg mt-6">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Sparkles className="h-5 w-5 text-accent" />
                        AI Explanation
                    </CardTitle>
                </CardHeader>
                <CardContent className="text-sm h-28 overflow-y-auto">
                    {isGeneratingExplanation && (
                        <div className="flex items-center gap-2 text-muted-foreground">
                            <Loader2 className="h-4 w-4 animate-spin" />
                            <span>Generating explanation...</span>
                        </div>
                    )}
                    {explanation && !isGeneratingExplanation && (
                        <div className="text-card-foreground whitespace-pre-wrap leading-relaxed">
                            {explanation.summary}
                        </div>
                    )}
                    {(vizState === 'idle' || (vizState !== 'running' && !explanation)) && !isGeneratingExplanation && (
                        <p className="text-muted-foreground">Run a visualization to see the AI explanation.</p>
                    )}
                </CardContent>
                {explanation && !isGeneratingExplanation && (
                    <CardFooter>
                        <Button variant="link" className="p-0 h-auto text-sm" onClick={() => setIsDetailedExplanationVisible(true)}>
                            See full explanation
                        </Button>
                    </CardFooter>
                )}
              </Card>
          </div>
      </div>
      
      <ComparativeAnalysis results={comparisonResults} isComparing={isComparing} />

      <Dialog open={isDetailedExplanationVisible} onOpenChange={setIsDetailedExplanationVisible}>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2 text-2xl">
                  <Sparkles className="h-6 w-6 text-accent" />
                  Detailed Breakdown
                </DialogTitle>
                <DialogDescription>
                  An analysis of how the{' '}
                  <span className="font-semibold text-primary">{lastRunAlgorithm === 'a-star' ? 'A* Search' : lastRunAlgorithm === 'dijkstra' ? "Dijkstra's" : "Breadth-First"}</span>
                  {' '} algorithm navigated the grid.
                </DialogDescription>
              </DialogHeader>
              {explanation?.detailed && (
                <div className="space-y-6 py-4 max-h-[60vh] overflow-y-auto pr-6">
                    <div>
                        <h4 className="font-semibold mb-2 text-foreground">How it worked:</h4>
                        <ol className="list-decimal list-inside space-y-2 text-muted-foreground">
                            {explanation.detailed.steps.map((step, index) => (
                                <li key={index} className="leading-relaxed">{step}</li>
                            ))}
                        </ol>
                    </div>
                    <Separator />
                    <div>
                        <h4 className="font-semibold mb-2 text-foreground">Real-world Example:</h4>
                        <p className="leading-relaxed text-muted-foreground">{explanation.detailed.example}</p>
                    </div>
                </div>
              )}
            </DialogContent>
        </Dialog>
    </div>
  );
};

export default PathfindingVisualizer;
