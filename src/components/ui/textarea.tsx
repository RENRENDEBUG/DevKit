import { forwardRef, type TextareaHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

export const textareaClassName =
  'flex min-h-[160px] w-full resize-y rounded-lg border border-input bg-background px-3 py-2.5 font-mono text-sm leading-6 text-foreground shadow-sm transition-colors placeholder:text-muted-foreground/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50';

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(
  ({ className, spellCheck = false, ...props }, ref) => (
    <textarea
      ref={ref}
      spellCheck={spellCheck}
      className={cn(textareaClassName, className)}
      {...props}
    />
  ),
);
Textarea.displayName = 'Textarea';
