import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export function LoadingScreen({ isLoading = true }) {
  if (!isLoading) return null;

  return (
    <div
      className={cn(
        'fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-background text-foreground'
      )}
    >
      <span className="font-serif text-3xl tracking-[0.14em] uppercase font-normal">
        Estate<span className="font-semibold text-brand">Vista</span>
      </span>
      <Loader2 className="mt-4 h-5 w-5 animate-spin text-muted-foreground" />
    </div>
  );
}

export default LoadingScreen;
