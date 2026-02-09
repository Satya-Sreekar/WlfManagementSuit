import { HTMLAttributes } from 'react'
import { cn } from '@/lib/utils'
import { Loader2 } from 'lucide-react'

export interface LoadingSpinnerProps extends HTMLAttributes<HTMLDivElement> {
  size?: 'sm' | 'md' | 'lg'
  text?: string
  fullScreen?: boolean
}

const sizeClasses = {
  sm: 'h-4 w-4',
  md: 'h-8 w-8',
  lg: 'h-12 w-12',
}

export function LoadingSpinner({
  size = 'md',
  text,
  fullScreen = false,
  className,
  ...props
}: LoadingSpinnerProps) {
  const spinner = (
    <div
      className={cn(
        'flex flex-col items-center justify-center gap-3',
        fullScreen && 'min-h-screen',
        className
      )}
      {...props}
    >
      <Loader2
        className={cn(
          'animate-spin text-primary-cyan',
          'drop-shadow-[0_0_8px_rgba(8,253,216,0.6)]',
          'animate-pulse-glow',
          sizeClasses[size]
        )}
      />
      {text && (
        <p className="text-sm text-muted-foreground animate-pulse">{text}</p>
      )}
    </div>
  )

  if (fullScreen) {
    return (
      <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm">
        {spinner}
      </div>
    )
  }

  return spinner
}

// Inline spinner variant for smaller use cases
export function InlineSpinner({
  size = 'sm',
  className,
}: {
  size?: 'sm' | 'md' | 'lg'
  className?: string
}) {
  return (
    <Loader2
      className={cn(
        'animate-spin text-primary-cyan',
        'drop-shadow-[0_0_4px_rgba(8,253,216,0.4)]',
        sizeClasses[size],
        className
      )}
    />
  )
}

