import type { ReactNode } from 'react'
import { Check } from 'lucide-react'

const steps = [
  { id: 1, label: 'Basic Info', description: 'Test details & marking' },
  { id: 2, label: 'Questions', description: 'Add MCQ questions' },
  { id: 3, label: 'Preview', description: 'Review & publish' },
]

interface WizardStepsProps {
  current: 1 | 2 | 3
}

export function WizardSteps({ current }: WizardStepsProps) {
  return (
    <div className="w-full shrink-0 lg:w-56">
      <nav className="space-y-1">
        {steps.map((step) => {
          const isComplete = step.id < current
          const isCurrent = step.id === current
          return (
            <div
              key={step.id}
              className={`flex items-start gap-3 rounded-lg px-3 py-3 ${
                isCurrent ? 'bg-primary-light' : ''
              }`}
            >
              <div
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${
                  isComplete
                    ? 'bg-primary text-white'
                    : isCurrent
                      ? 'border-2 border-primary bg-white text-primary'
                      : 'border-2 border-[#e2e8f0] bg-white text-[#a0aec0]'
                }`}
              >
                {isComplete ? <Check size={14} /> : step.id}
              </div>
              <div>
                <p
                  className={`text-sm font-semibold ${
                    isCurrent ? 'text-primary' : isComplete ? 'text-[#2d3748]' : 'text-[#a0aec0]'
                  }`}
                >
                  {step.label}
                </p>
                <p className="text-xs text-[#a0aec0]">{step.description}</p>
              </div>
            </div>
          )
        })}
      </nav>
    </div>
  )
}

export function WizardLayout({
  current,
  children,
  title,
  subtitle,
}: {
  current: 1 | 2 | 3
  children: ReactNode
  title: string
  subtitle?: string
}) {
  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[#2d3748]">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
      </div>
      <div className="flex flex-col gap-8 lg:flex-row">
        <WizardSteps current={current} />
        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </div>
  )
}
