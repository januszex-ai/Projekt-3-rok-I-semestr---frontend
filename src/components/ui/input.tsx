import * as React from 'react'
import { cn } from 'cn'

function Input({ className, type, ...props }: React.ComponentProps<'input'>) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        'w-full min-w-0 rounded-lg border border-input bg-card p-3 text-base placeholder:text-muted-foreground enabled:hover:border-primary focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card aria-invalid:border-destructive-text disabled:bg-muted disabled:text-muted-foreground disabled:cursor-not-allowed min-h-12',
        className,
      )}
      {...props}
    />
  )
}

export { Input }
