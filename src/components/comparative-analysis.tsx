'use client';

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartConfig,
} from '@/components/ui/chart';
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import { Loader2, TrendingUp } from 'lucide-react';
import type { ComparisonResult } from '@/lib/types';

interface ComparativeAnalysisProps {
  results: ComparisonResult[];
  isComparing: boolean;
}

const chartConfig = {
  visitedCount: {
    label: 'Visited Cells',
    color: 'hsl(var(--primary))',
  },
} satisfies ChartConfig;

const algorithmNames: Record<string, string> = {
  'a-star': 'A* Search',
  dijkstra: "Dijkstra's",
  bfs: 'Breadth-First',
};

export function ComparativeAnalysis({ results, isComparing }: ComparativeAnalysisProps) {
  if (results.length === 0 && !isComparing) {
    return null;
  }

  if(isComparing) {
      return (
        <Card className="w-full shadow-lg mt-6">
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-6 w-6 text-accent" />
                Comparative Analysis
                </CardTitle>
                <CardDescription>
                Running other algorithms to compare performance...
                </CardDescription>
            </CardHeader>
            <CardContent className="flex items-center justify-center h-48">
                <Loader2 className="h-8 w-8 animate-spin text-primary"/>
            </CardContent>
        </Card>
      );
  }

  const chartData = results.map(r => ({
      name: algorithmNames[r.algorithm]?.split(' ')[0] || r.algorithm,
      visitedCount: r.visitedCount,
  })).sort((a, b) => a.visitedCount - b.visitedCount);

  return (
    <Card className="w-full shadow-lg mt-6">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <TrendingUp className="h-6 w-6 text-accent" />
          Comparative Analysis
        </CardTitle>
        <CardDescription>
          A side-by-side comparison of algorithm performance on the current grid.
        </CardDescription>
      </CardHeader>
      <CardContent className="grid md:grid-cols-2 gap-8">
        <div>
          <h4 className="font-semibold mb-4 text-card-foreground">Performance Metrics</h4>
          <div className="border rounded-lg">
            <Table>
                <TableHeader>
                <TableRow>
                    <TableHead>Algorithm</TableHead>
                    <TableHead className="text-right">Path Length</TableHead>
                    <TableHead className="text-right">Visited Cells</TableHead>
                </TableRow>
                </TableHeader>
                <TableBody>
                {results.map((result) => (
                    <TableRow key={result.algorithm}>
                    <TableCell className="font-medium">{algorithmNames[result.algorithm] || result.algorithm}</TableCell>
                    <TableCell className="text-right">{result.pathLength > 0 ? result.pathLength : 'N/A'}</TableCell>
                    <TableCell className="text-right">{result.visitedCount}</TableCell>
                    </TableRow>
                ))}
                </TableBody>
            </Table>
          </div>
        </div>
        <div>
           <h4 className="font-semibold mb-4 text-card-foreground">Efficiency (Visited Cells)</h4>
           <div className="h-[200px] text-xs">
            <ChartContainer config={chartConfig} className="w-full h-full">
                <BarChart data={chartData} margin={{ top: 5, right: 10, left: -10, bottom: 5 }} layout="vertical">
                    <CartesianGrid horizontal={false} />
                    <YAxis
                        dataKey="name"
                        type="category"
                        tickLine={false}
                        tickMargin={5}
                        axisLine={false}
                        width={70}
                    />
                    <XAxis type="number" hide />
                    <ChartTooltip
                        cursor={false}
                        content={<ChartTooltipContent indicator="line" />}
                    />
                    <Bar dataKey="visitedCount" fill="var(--color-visitedCount)" radius={4} />
                </BarChart>
            </ChartContainer>
           </div>
        </div>
      </CardContent>
    </Card>
  );
}
