interface BreadcrumbItem {
  label: string
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[]
}

export function Breadcrumbs({ items }: BreadcrumbsProps) {
  return (
    <nav className="mb-4 text-sm text-[#94a3b8]" aria-label="Breadcrumb">
      {items.map((item, i) => (
        <span key={item.label}>
          {i > 0 && <span className="mx-1.5">/</span>}
          <span
            className={
              i === items.length - 1 ? 'text-[#64748b]' : 'text-[#94a3b8]'
            }
          >
            {item.label}
          </span>
        </span>
      ))}
    </nav>
  )
}
