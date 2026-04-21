import { type HTMLAttributes } from 'react'

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  padding?: string
}

export default function Card({ padding, className = '', children, ...props }: CardProps) {
  return (
    <div
      className={[
        'bg-card border border-border-default rounded shadow-sm',
        padding ?? 'p-5',
        className,
      ].join(' ')}
      {...props}
    >
      {children}
    </div>
  )
}
