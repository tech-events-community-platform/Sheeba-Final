import { Suspense } from 'react';
import { RouterProvider } from 'react-router-dom';
import { router } from './router';
import { AuthProvider } from './context/AuthContext';

const RouteFallback = () => (
  <div className="min-h-screen flex items-center justify-center bg-[#FAF7F5]">
    <div className="flex flex-col items-center gap-3">
      <div className="w-8 h-8 border-3 border-[#63474D]/20 border-t-[#63474D] rounded-full animate-spin" />
      <span className="text-xs font-bold text-[#756366]">Loading Sheeba...</span>
    </div>
  </div>
);

export function App() {
  return (
    <AuthProvider>
      <Suspense fallback={<RouteFallback />}>
        <RouterProvider router={router} />
      </Suspense>
    </AuthProvider>
  );
}

export default App;
