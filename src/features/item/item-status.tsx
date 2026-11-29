import { Link } from 'react-router'

import type { NodeDetailDto } from '@/api/generated/model'
import { StatusBadge } from '@/components/status-badge'
import dayjs from '@/lib/dayjs'

/** Selo de status + "há quanto tempo" + nota; explica o status herdado. */
export function ItemStatus({ item }: { item: NodeDetailDto }) {
  const { effectiveStatus } = item
  const inherited =
    item.status === 'no_lugar' &&
    effectiveStatus.inherited &&
    effectiveStatus.status !== 'no_lugar'
  const own = item.status !== 'no_lugar'
  if (!own && !inherited) return null

  const ancestor = effectiveStatus.ancestor
  const since = own && item.statusSince ? dayjs(item.statusSince) : null

  return (
    <section aria-label="Status" className="space-y-1.5">
      <StatusBadge
        status={item.status}
        statusSince={item.statusSince}
        effectiveStatus={effectiveStatus}
        className="text-sm"
      />
      {since && (
        <p className="text-sm text-muted-foreground">
          Desde {since.format('D [de] MMM')} · {since.fromNow()}
        </p>
      )}
      {own && item.statusNote && (
        <p className="text-sm text-muted-foreground">{item.statusNote}</p>
      )}
      {inherited && ancestor && (
        <p className="text-sm text-muted-foreground">
          Está dentro de{' '}
          <Link
            to={
              ancestor.kind === 'lugar'
                ? `/lugar/${ancestor.id}`
                : `/item/${ancestor.id}`
            }
            className="font-medium text-foreground underline-offset-2 hover:underline"
          >
            {ancestor.name}
          </Link>
          , que não está no lugar.
        </p>
      )}
    </section>
  )
}
