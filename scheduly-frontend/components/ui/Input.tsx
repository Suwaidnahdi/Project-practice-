'use client'

import { forwardRef, type InputHTMLAttributes } from 'react'

type InputVariant = 'default' | 'error'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  helperText?: string
  variant?: InputVariant
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, helperText, variant = 'default', id, className = '', ...props }, ref) => {
    const inputId = id ?? (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined)
    const isError = variant === 'error'

    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label
            htmlFor={inputId}
            className="text-[13px] font-semibold text-heading"
          >
            {label}
          </label>
        )}

        <input
          ref={ref}
          id={inputId}
          className={[
            'block w-full h-10 px-3',
            'bg-card rounded border',
            'text-[14px] text-heading',
            'placeholder:text-body',
            'transition-[border-color,box-shadow] duration-[120ms] ease-out',
            'outline-none',
            isError
              ? 'border-error focus:border-error focus:shadow-focus'
              : 'border-border-default hover:border-border-muted focus:border-primary focus:shadow-focus',
            className,
          ].join(' ')}
          {...props}
        />

        {helperText && (
          <p className={`text-[12px] ${isError ? 'text-error' : 'text-body'}`}>
            {helperText}
          </p>
        )}
      </div>
    )
  }
)

Input.displayName = 'Input'

export default Input
