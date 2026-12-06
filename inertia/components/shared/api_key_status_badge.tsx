import type { ApiKeyStatus } from '#staff/validators/api_key_validator'
import { Badge } from '~/components/ui/badge'
import { cn } from '~/lib/utils'

const statuses: Record<ApiKeyStatus, { label: string; className: string }> = {
  pending: { label: 'En attente', className: 'bg-amber-500/15 text-amber-500' },
  approved: { label: 'Approuvée', className: 'bg-emerald-500/15 text-emerald-500' },
  rejected: { label: 'Refusée', className: 'bg-destructive/15 text-destructive' },
  revoked: { label: 'Révoquée', className: 'bg-muted text-muted-foreground' },
}

export function ApiKeyStatusBadge({ status }: { status: ApiKeyStatus }) {
  const { label, className } = statuses[status]

  return (
    <Badge variant="outline" className={cn('border-transparent', className)}>
      {label}
    </Badge>
  )
}

export const apiKeyStatusLabels = Object.fromEntries(
  Object.entries(statuses).map(([key, value]) => [key, value.label])
) as Record<ApiKeyStatus, string>

export function formatRateLimit({ max, window }: { max: number; window: number }) {
  if (window === 60) return `${max} req/min`
  if (window === 3600) return `${max} req/h`
  if (window === 86400) return `${max} req/jour`
  return `${max} req/${window}s`
}
