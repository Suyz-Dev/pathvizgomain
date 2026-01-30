# PathViz - Pathfinding Visualizer

This is a Next.js application for visualizing pathfinding algorithms like Dijkstra, A*, and BFS.

To get started, take a look at src/app/page.tsx.

## Features

- 🎯 Visualize Dijkstra's, A*, and Breadth-First Search algorithms
- 🤖 AI-powered explanations (with graceful fallback when API key not configured)
- 🎨 Modern UI with Tailwind CSS and Radix UI components
- 📊 Real-time performance metrics and algorithm comparison
- 🔄 Interactive grid manipulation with wall placement

## Deployment

### Vercel Deployment

1. Push your code to GitHub
2. Go to [Vercel](https://vercel.com) and create a new project
3. Import your GitHub repository
4. Vercel will automatically detect the Next.js configuration
5. Deploy!

### Environment Variables (Optional)

For AI features, add your Google AI API key:
```
GOOGLE_GENAI_API_KEY=your_api_key_here
```

The application works perfectly without AI features - you'll get helpful fallback explanations.

## Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.
