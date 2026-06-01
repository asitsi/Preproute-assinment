import type { ReactNode } from 'react'

interface CardProps {
  children: ReactNode
  className?: string
  padding?: 'sm' | 'md' | 'lg'
}

const paddingMap = {
  sm: 'p-5',
  md: 'p-6',
  lg: 'p-8',
}

export function Card({ children, className = '', padding = 'lg' }: CardProps) {
  return (
    <div
      className={`rounded-xl border border-[#e8ecf1] bg-white shadow-sm ${paddingMap[padding]} ${className}`}
    >
      {children}
    </div>
  )
}
