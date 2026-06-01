interface RadioOption {
  value: string
  label: string
}

interface RadioGroupProps {
  label?: string
  options: RadioOption[]
  value: string
  onChange: (value: string) => void
  name: string
  error?: string
  required?: boolean
}

export function RadioGroup({
  label,
  options,
  value,
  onChange,
  name,
  error,
  required,
}: RadioGroupProps) {
  return (
    <div className="space-y-2">
      {label && (
        <span className="text-sm font-semibold text-[#4a5568]">
          {label}
          {required && <span className="text-red-500"> *</span>}
        </span>
      )}
      <div className="flex flex-wrap gap-3">
        {options.map((opt) => (
          <label
            key={opt.value}
            className={`flex cursor-pointer items-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-medium transition ${
              value === opt.value
                ? 'border-primary bg-primary-light text-primary'
                : 'border-[#e2e8f0] bg-white text-[#4a5568] hover:border-[#cbd5e0]'
            }`}
          >
            <input
              type="radio"
              name={name}
              value={opt.value}
              checked={value === opt.value}
              onChange={() => onChange(opt.value)}
              className="sr-only"
            />
            {opt.label}
          </label>
        ))}
      </div>
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  )
}
