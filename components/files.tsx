// app/page.tsx
'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import FileBrowser from '@/components/FileBrowser';

const queryClient = new QueryClient();

export default function Home() {
  return (
    <QueryClientProvider client={queryClient}>
      <div className="min-h-screen bg-slate-900 p-4 md:p-8">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-2xl font-bold text-slate-100 mb-6">File Storage{` (Aws S3)`}</h1>
          <FileBrowser />
        </div>
      </div>
    </QueryClientProvider>
  );
}