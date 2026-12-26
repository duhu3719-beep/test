import type { ReactNode } from 'react';

interface GameActionDockProps {
  children: ReactNode;
  maxWidth?: '2xl' | '4xl' | '5xl' | '6xl';
  className?: string;
}

const MAX_WIDTH_CLASS = {
  '2xl': 'max-w-2xl',
  '4xl': 'max-w-4xl',
  '5xl': 'max-w-5xl',
  '6xl': 'max-w-6xl',
} as const;

export function GameActionDock({
  children,
  maxWidth = '4xl',
  className = '',
}: GameActionDockProps) {
  return (
    <div
      className={`fixed inset-x-0 bottom-0 z-30 border-t border-[#2C3354] bg-[#0E101E]/95 px-3 sm:px-4 py-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] backdrop-blur-md ${className}`}
    >
      <div className={`${MAX_WIDTH_CLASS[maxWidth]} mx-auto flex items-center justify-between gap-2 sm:gap-3`}>
        {children}
      </div>
    </div>
  );
}
