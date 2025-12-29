import * as React from 'react';
import { cn } from '@/lib/utils';
import { Label } from './label';

export interface CheckboxProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: string;
}

const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(
  ({ className, label, id, ...props }, ref) => {
    const checkboxId = id || `checkbox-${Math.random().toString(36).substr(2, 9)}`;

    const checkbox = (
      <input
        type="checkbox"
        className={cn(
          'h-4 w-4 rounded border-input-border bg-input text-primary focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50',
          className
        )}
        ref={ref}
        id={checkboxId}
        {...props}
      />
    );

    if (label) {
      return (
        <div className="flex items-center space-x-2">
          {checkbox}
          <Label htmlFor={checkboxId} className="cursor-pointer">
            {label}
          </Label>
        </div>
      );
    }

    return checkbox;
  }
);
Checkbox.displayName = 'Checkbox';

export { Checkbox };
