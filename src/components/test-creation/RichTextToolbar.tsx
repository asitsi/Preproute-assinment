import {
  Bold,
  Code,
  Image,
  Italic,
  Link,
  List,
  ListOrdered,
  Quote,
  RemoveFormatting,
  Underline,
} from 'lucide-react'

export function RichTextToolbar() {
  const btn =
    'rounded p-1.5 text-[#64748b] hover:bg-[#f1f5f9] hover:text-[#334155]'
  return (
    <div className="flex flex-wrap gap-0.5 border-b border-[#e8ecf1] px-2 py-1.5">
      {[Bold, Italic, Underline, Link, List, ListOrdered, Image, Quote, Code].map(
        (Icon, i) => (
          <button key={i} type="button" className={btn} aria-hidden>
            <Icon size={16} />
          </button>
        ),
      )}
      <button type="button" className={btn} aria-hidden>
        <RemoveFormatting size={16} />
      </button>
    </div>
  )
}
