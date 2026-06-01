interface MultiSelectProps {
  label?: string
  options: { value: string; label: string }[]
  value: string[]
  onChange: (value: string[]) => void
  disabled?: boolean
  error?: string
  required?: boolean
}

export function MultiSelect({
  label,
  options,
  value,
  onChange,
  disabled,
  error,
  required,
}: MultiSelectProps) {
  const toggle = (optionValue: string) => {
    if (value.includes(optionValue)) {
      onChange(value.filter((v) => v !== optionValue))
    } else {
      onChange([...value, optionValue])
    }
  }

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <span className="text-sm font-semibold text-[#4a5568]">
          {label}
          {required && <span className="text-red-500"> *</span>}
        </span>
      )}
      <div
        className={`max-h-40 overflow-y-auto rounded-lg border bg-white p-2 ${disabled ? 'opacity-50' : ''} ${error ? 'border-red-400' : 'border-[#e2e8f0]'}`}
      >
        {options.length === 0 ? (
          <p className="px-2 py-3 text-center text-sm text-muted">
            No options available
          </p>
        ) : (
          options.map((opt) => (
            <label
              key={opt.value}
              className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-sm hover:bg-[#f7fafc]"
            >
              <input
                type="checkbox"
                checked={value.includes(opt.value)}
                onChange={() => toggle(opt.value)}
                disabled={disabled}
                className="h-4 w-4 rounded border-[#cbd5e0] text-primary focus:ring-primary"
              />
              <span className="text-[#4a5568]">{opt.label}</span>
            </label>
          ))
        )}
      </div>
      {value.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {value.map((v) => {
            const opt = options.find((o) => o.value === v)
            return (
              <span
                key={v}
                className="rounded-full bg-primary-light px-2.5 py-0.5 text-xs font-medium text-primary"
              >
                {opt?.label ?? v}
              </span>
            )
          })}
        </div>
      )}
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  )
}
