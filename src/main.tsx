import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import './index.css';
import "./elements/register-elements.ts";
import App from './App.tsx';


// // fetching server time
const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
          staleTime: 0,
          refetchOnWindowFocus: false,
        }
    }
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  </StrictMode>,
)
