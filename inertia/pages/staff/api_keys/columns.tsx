import { type ColumnDef } from '@tanstack/react-table'
import { BanIcon, CheckIcon, EditIcon, Trash2Icon, XIcon } from 'lucide-react'

import { ApiKeyStatusBadge, formatRateLimit } from '~/components/shared/api_key_status_badge'
import { Button } from '~/components/ui/button'
import {
  type ApiKey,
  type ApiKeyScope,
  ApproveApiKeyDialog,
  ConfirmApiKeyDialog,
  EditApiKeyDialog,
  RejectApiKeyDialog,
} from './api_key_dialogs'

const formatDate = (value: string | null) =>
  value ? new Date(value).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' }) : '—'

export const getColumns = (scopes: ApiKeyScope[]): ColumnDef<ApiKey>[] => [
  {
    accessorKey: 'name',
    header: 'Projet',
    cell: ({ row }) => (
      <div className="grid max-w-72">
        <span className="font-medium">{row.original.name}</span>
        <span className="truncate text-muted-foreground" title={row.original.description}>
          {row.original.description}
        </span>
        {row.original.website && (
          <a
            href={row.original.website}
            target="_blank"
            rel="noreferrer noopener"
            className="truncate text-xs underline"
          >
            {row.original.website}
          </a>
        )}
      </div>
    ),
  },
  {
    id: 'username',
    // Discord ID included so the global search can find it
    accessorFn: (row) => `${row.username} ${row.discordId}`,
    header: 'Demandeur',
    cell: ({ row }) => (
      <div className="grid">
        <span>{row.original.username}</span>
        <span className="text-xs text-muted-foreground">{row.original.discordId}</span>
      </div>
    ),
  },
  {
    accessorKey: 'status',
    header: 'Statut',
    filterFn: (row, _columnId, value: string) => value === 'all' || row.original.status === value,
    cell: ({ row }) => (
      <div className="grid gap-1">
        <ApiKeyStatusBadge status={row.original.status} />
        {row.original.reviewedBy && (
          <span className="text-xs text-muted-foreground">
            par {row.original.reviewedBy} · {formatDate(row.original.reviewedAt)}
          </span>
        )}
      </div>
    ),
  },
  {
    header: 'Limite',
    cell: ({ row }) => (
      <div className="grid">
        <span>{formatRateLimit(row.original.rateLimit)}</span>
        <span className="text-xs text-muted-foreground">
          {row.original.scopes.length} endpoint(s)
        </span>
      </div>
    ),
  },
  {
    header: 'Utilisation',
    cell: ({ row }) => (
      <div className="grid">
        <span>{row.original.requestCount} requêtes</span>
        <span className="text-xs text-muted-foreground">
          Dernière : {formatDate(row.original.lastUsedAt)}
        </span>
        {row.original.keyPrefix && (
          <code className="text-xs text-muted-foreground">{row.original.keyPrefix}…</code>
        )}
      </div>
    ),
  },
  {
    accessorKey: 'createdAt',
    header: 'Demandée le',
    cell: ({ row }) => formatDate(row.original.createdAt),
  },
  {
    header: 'Actions',
    cell: ({ row }) => {
      const apiKey = row.original
      return (
        <div className="flex justify-end">
          {apiKey.status !== 'approved' && (
            <ApproveApiKeyDialog apiKey={apiKey} scopes={scopes}>
              <Button variant="ghost" size="icon" aria-label="Approuver">
                <CheckIcon className="text-emerald-500" />
              </Button>
            </ApproveApiKeyDialog>
          )}
          {apiKey.status === 'pending' && (
            <RejectApiKeyDialog apiKey={apiKey}>
              <Button variant="ghost" size="icon" aria-label="Refuser">
                <XIcon className="text-destructive" />
              </Button>
            </RejectApiKeyDialog>
          )}
          {apiKey.status === 'approved' && (
            <ConfirmApiKeyDialog apiKey={apiKey} action="revoke">
              <Button variant="ghost" size="icon" aria-label="Révoquer">
                <BanIcon />
              </Button>
            </ConfirmApiKeyDialog>
          )}
          <EditApiKeyDialog apiKey={apiKey} scopes={scopes}>
            <Button variant="ghost" size="icon" aria-label="Modifier">
              <EditIcon />
            </Button>
          </EditApiKeyDialog>
          <ConfirmApiKeyDialog apiKey={apiKey} action="delete">
            <Button variant="ghost" size="icon" aria-label="Supprimer">
              <Trash2Icon />
            </Button>
          </ConfirmApiKeyDialog>
        </div>
      )
    },
  },
]
