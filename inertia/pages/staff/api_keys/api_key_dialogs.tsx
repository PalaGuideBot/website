import { Link, useForm } from '@inertiajs/react'
import * as React from 'react'
import { toast } from 'sonner'

import type { Infer } from '@vinejs/vine/types'

import type { apiKeyScopesValidator, apiKeyValidator } from '#staff/validators/api_key_validator'
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '~/components/ui/alert_dialog'
import { Button } from '~/components/ui/button'
import { Checkbox } from '~/components/ui/checkbox'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from '~/components/ui/dialog'
import { FormItem, FormLabel, FormMessage } from '~/components/ui/form'
import { Input } from '~/components/ui/input'
import { Textarea } from '~/components/ui/textarea'

export type ApiKey = Infer<typeof apiKeyValidator>
export type ApiKeyScope = Infer<typeof apiKeyScopesValidator>[number]

const sideDialogClassName =
  'flex flex-col gap-2 translate-x-0 translate-y-0 left-auto right-0 top-14 bottom-0 border-r-0'

/* Shared fields */

type LimitsData = {
  scopes: string[]
  rateLimit: { max: number; window: number }
}

function LimitsFields({
  data,
  errors,
  onChange,
  scopes,
}: {
  data: LimitsData
  errors: Partial<Record<string, string>>
  onChange: (value: LimitsData) => void
  scopes: ApiKeyScope[]
}) {
  const setLimits = (value: Partial<LimitsData>) => onChange({ ...data, ...value })

  return (
    <>
      <FormItem>
        <FormLabel>Endpoints autorisés</FormLabel>
        {scopes.map((scope) => (
          <label key={scope.name} className="flex items-center gap-2 text-sm">
            <Checkbox
              checked={data.scopes.includes(scope.name)}
              onCheckedChange={(checked) =>
                setLimits({
                  scopes: checked
                    ? [...data.scopes, scope.name]
                    : data.scopes.filter((name) => name !== scope.name),
                })
              }
            />
            <code>
              {scope.method} {scope.path}
            </code>
          </label>
        ))}
        <FormMessage message={errors.scopes} />
      </FormItem>
      <div className="grid grid-cols-2 gap-2">
        <FormItem>
          <FormLabel htmlFor="rateLimit.max">Requêtes max</FormLabel>
          <Input
            id="rateLimit.max"
            type="number"
            min={1}
            value={data.rateLimit.max}
            onChange={(event) =>
              setLimits({ rateLimit: { ...data.rateLimit, max: Number(event.target.value) } })
            }
          />
          <FormMessage message={errors['rateLimit.max']} />
        </FormItem>
        <FormItem>
          <FormLabel htmlFor="rateLimit.window">Fenêtre (secondes)</FormLabel>
          <Input
            id="rateLimit.window"
            type="number"
            min={1}
            value={data.rateLimit.window}
            onChange={(event) =>
              setLimits({ rateLimit: { ...data.rateLimit, window: Number(event.target.value) } })
            }
          />
          <FormMessage message={errors['rateLimit.window']} />
        </FormItem>
      </div>
    </>
  )
}

/* Approve */

export function ApproveApiKeyDialog({
  children,
  apiKey,
  scopes,
}: {
  children: React.ReactNode
  apiKey: ApiKey
  scopes: ApiKeyScope[]
}) {
  const [open, setOpen] = React.useState(false)
  const form = useForm<LimitsData>({
    scopes: apiKey.scopes,
    rateLimit: apiKey.rateLimit,
  })

  const onSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    form.post(`/staff/api-keys/${apiKey.id}/approve`, {
      preserveState: true,
      onSuccess: () => {
        setOpen(false)
        toast.success(`Clé "${apiKey.name}" approuvée`)
      },
    })
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent
        transparentOverlay
        onOpenAutoFocus={(event) => event.preventDefault()}
        animation="right-to-left"
        className={sideDialogClassName}
      >
        <DialogTitle>Approuver « {apiKey.name} »</DialogTitle>
        <DialogDescription>
          Demandée par {apiKey.username}. L'utilisateur pourra ensuite générer sa clé.
        </DialogDescription>
        <form onSubmit={onSubmit} className="flex flex-col gap-2">
          <LimitsFields
            data={{ scopes: form.data.scopes, rateLimit: form.data.rateLimit }}
            errors={form.errors as Partial<Record<string, string>>}
            onChange={(value) => form.setData((previous) => ({ ...previous, ...value }))}
            scopes={scopes}
          />
          <div className="flex justify-end mt-2">
            <Button variant="secondary" disabled={form.processing}>
              Approuver
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

/* Edit */

export function EditApiKeyDialog({
  children,
  apiKey,
  scopes,
}: {
  children: React.ReactNode
  apiKey: ApiKey
  scopes: ApiKeyScope[]
}) {
  const [open, setOpen] = React.useState(false)
  const form = useForm({
    name: apiKey.name,
    description: apiKey.description,
    scopes: apiKey.scopes,
    rateLimit: apiKey.rateLimit,
  })

  const onOpenChange = (isOpen: boolean) => {
    setOpen(isOpen)
    if (!isOpen && form.isDirty) form.reset()
  }

  const onSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    form.put(`/staff/api-keys/${apiKey.id}`, {
      preserveState: true,
      onSuccess: () => {
        setOpen(false)
        toast.success('Clé modifiée')
      },
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent
        transparentOverlay
        onOpenAutoFocus={(event) => event.preventDefault()}
        animation="right-to-left"
        className={sideDialogClassName}
      >
        <DialogTitle>Modifier « {apiKey.name} »</DialogTitle>
        <DialogDescription className="sr-only">Modification d'une clé API</DialogDescription>
        <form onSubmit={onSubmit} className="flex flex-col gap-2">
          <FormItem>
            <FormLabel htmlFor="name">Nom</FormLabel>
            <Input
              id="name"
              value={form.data.name}
              onChange={(event) => form.setData('name', event.target.value)}
            />
            <FormMessage message={form.errors.name} />
          </FormItem>
          <FormItem>
            <FormLabel htmlFor="description">Description</FormLabel>
            <Textarea
              id="description"
              value={form.data.description}
              onChange={(event) =>
                form.setData('description', (event.target as HTMLTextAreaElement).value)
              }
            />
            <FormMessage message={form.errors.description} />
          </FormItem>
          <LimitsFields
            data={{ scopes: form.data.scopes, rateLimit: form.data.rateLimit }}
            errors={form.errors as Partial<Record<string, string>>}
            onChange={(value) => form.setData((previous) => ({ ...previous, ...value }))}
            scopes={scopes}
          />
          <div className="flex justify-end mt-2">
            <Button variant="secondary" disabled={form.processing}>
              Modifier
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

/* Reject */

export function RejectApiKeyDialog({
  children,
  apiKey,
}: {
  children: React.ReactNode
  apiKey: ApiKey
}) {
  const [open, setOpen] = React.useState(false)
  const form = useForm({ reason: '' })

  const onSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    form.post(`/staff/api-keys/${apiKey.id}/reject`, {
      preserveState: true,
      onSuccess: () => {
        setOpen(false)
        toast.success('Demande refusée')
      },
    })
  }

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger asChild>{children}</AlertDialogTrigger>
      <AlertDialogContent>
        <form onSubmit={onSubmit} className="grid gap-4">
          <AlertDialogHeader>
            <AlertDialogTitle>
              Refuser la demande <span className="text-primary">{apiKey.name}</span> ?
            </AlertDialogTitle>
            <AlertDialogDescription>
              Le motif sera visible par {apiKey.username}.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <FormItem>
            <FormLabel htmlFor="reason">Motif (optionnel)</FormLabel>
            <Textarea
              id="reason"
              value={form.data.reason}
              maxLength={500}
              onChange={(event) =>
                form.setData('reason', (event.target as HTMLTextAreaElement).value)
              }
            />
            <FormMessage message={form.errors.reason} />
          </FormItem>
          <AlertDialogFooter>
            <AlertDialogCancel type="button">Annuler</AlertDialogCancel>
            <Button variant="secondary" disabled={form.processing}>
              Refuser
            </Button>
          </AlertDialogFooter>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  )
}

/* Revoke / Delete */

export function ConfirmApiKeyDialog({
  children,
  apiKey,
  action,
}: {
  children: React.ReactNode
  apiKey: ApiKey
  action: 'revoke' | 'delete'
}) {
  const [open, setOpen] = React.useState(false)

  const content =
    action === 'revoke'
      ? {
          title: 'Révoquer la clé',
          description:
            "La clé cessera de fonctionner immédiatement. Vous pourrez la réapprouver plus tard, l'utilisateur devra alors en générer une nouvelle.",
          button: 'Révoquer',
          href: `/staff/api-keys/${apiKey.id}/revoke`,
          method: 'post' as const,
          success: 'Clé révoquée',
        }
      : {
          title: 'Supprimer la clé',
          description:
            'Cette action est irréversible : la demande et la clé seront définitivement supprimées.',
          button: 'Supprimer',
          href: `/staff/api-keys/${apiKey.id}`,
          method: 'delete' as const,
          success: 'Clé supprimée',
        }

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger asChild>{children}</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            {content.title} <span className="text-primary">{apiKey.name}</span> ?
          </AlertDialogTitle>
          <AlertDialogDescription>{content.description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Annuler</AlertDialogCancel>
          <Button variant="secondary" asChild>
            <Link
              href={content.href}
              method={content.method}
              as="button"
              preserveScroll
              onSuccess={() => {
                setOpen(false)
                toast.success(content.success)
              }}
            >
              {content.button}
            </Link>
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
