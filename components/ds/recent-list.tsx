import { SiteIcon } from "@/components/ds/site-icon"

export type RecentItem = {
  id: string
  name: string
  href: string
  category: string
  when: string
  iconSrc?: string | null
}

/** Últimos guardados, uno por fila. El enlace es la fila entera, no solo el nombre. */
function RecentList({ items }: { items: RecentItem[] }) {
  return (
    <ul className="flex flex-col">
      {items.map((item) => (
        <li key={item.id} className="border-t border-dotted border-faint first:border-t-0">
          <a
            href={item.href}
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-w-0 items-center gap-3 rounded-lg px-1.5 py-1.5 transition-colors duration-150 hover:bg-accent pointer-coarse:min-h-11"
          >
            <SiteIcon src={item.iconSrc} name={item.name} />
            <span className="min-w-0 flex-1 truncate text-sm">{item.name}</span>
            <span className="hidden shrink-0 font-mono text-2xs text-muted-foreground sm:inline">{item.category}</span>
            <span className="shrink-0 font-mono text-2xs text-muted-foreground">{item.when}</span>
          </a>
        </li>
      ))}
    </ul>
  )
}

export { RecentList }
