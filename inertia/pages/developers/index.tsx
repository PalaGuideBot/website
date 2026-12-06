import type { InferPageProps } from '@adonisjs/inertia/types'
import type { Infer } from '@vinejs/vine/types'
import { Link, useForm } from '@inertiajs/react'
import { HTTPError } from 'ky'
import { CheckIcon, CopyIcon, KeyRoundIcon, RefreshCwIcon, Trash2Icon } from 'lucide-react'
import * as React from 'react'
import { toast } from 'sonner'

import type DeveloperController from '#controllers/developer_controller'
import type { apiKeyScopesValidator, apiKeyValidator } from '#staff/validators/api_key_validator'
import { DefaultLayout } from '~/components/layouts/default'
import { ApiKeyStatusBadge, formatRateLimit } from '~/components/shared/api_key_status_badge'
import { Head } from '~/components/shared/head'
import { Alert, AlertDescription, AlertTitle } from '~/components/ui/alert'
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
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '~/components/ui/card'
import { FormItem, FormLabel, FormMessage } from '~/components/ui/form'
import { Input } from '~/components/ui/input'
import { Textarea } from '~/components/ui/textarea'
import { useCopyToClipboard } from '~/hooks/use_copy_clipboard'
import { client } from '~/lib/client'

type DevelopersPageProps = InferPageProps<DeveloperController, 'index'>
type ApiKey = Infer<typeof apiKeyValidator>
type ApiKeyScope = Infer<typeof apiKeyScopesValidator>[number]

const API_BASE_URL = 'https://api.palaguidebot.fr'

export default function DevelopersPage(props: DevelopersPageProps) {
  const { apiKeys, scopes } = props

  return (
    <>
      <Head title="API" />
      <DefaultLayout className="bg-secondary-50 grow">
        <div className="flex min-h-[calc(100vh-(--spacing(16)))] flex-col gap-4 p-4 md:gap-8 md:p-10">
          <div className="mx-auto grid w-full max-w-4xl gap-2">
            <h1 className="text-3xl font-semibold">API PalaGuideBot</h1>
            <p className="text-muted-foreground">
              Utilisez les données de PalaGuideBot dans vos projets. Faites une demande de clé, le
              staff la validera puis vous pourrez la générer ici.
            </p>
          </div>
          <div className="mx-auto grid w-full max-w-4xl gap-6">
            <DocumentationCard scopes={scopes} />
            <Card className="bg-background gap-4">
              <CardHeader className="flex-col">
                <CardTitle>Mes clés</CardTitle>
                <CardDescription>Vos demandes et leurs statuts.</CardDescription>
              </CardHeader>
              <CardContent className="grid gap-3">
                {apiKeys.length === 0 && (
                  <p className="text-sm text-muted-foreground">Aucune demande pour le moment.</p>
                )}
                {apiKeys.map((apiKey: ApiKey) => (
                  <ApiKeyItem key={apiKey.id} apiKey={apiKey} />
                ))}
              </CardContent>
            </Card>
            <RequestForm />
          </div>
        </div>
      </DefaultLayout>
    </>
  )
}

function DocumentationCard({ scopes }: { scopes: ApiKeyScope[] }) {
  return (
    <Card className="bg-background gap-4">
      <CardHeader className="flex-col">
        <CardTitle>Utilisation</CardTitle>
        <CardDescription>
          Envoyez votre clé dans l'en-tête <code>X-API-Key</code> (ou{' '}
          <code>Authorization: Bearer</code>).
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4 text-sm">
        <pre className="bg-muted rounded-md p-3 overflow-x-auto">
          <code>{`curl -H "X-API-Key: pgb_xxxxxxxx" ${API_BASE_URL}/players/Notch`}</code>
        </pre>
        <div className="grid gap-1">
          <p className="font-medium">Endpoints disponibles</p>
          {scopes.map((scope) => (
            <p key={scope.name}>
              <code className="font-semibold">
                {scope.method} {scope.path}
              </code>{' '}
              <span className="text-muted-foreground">— {scope.description}</span>
            </p>
          ))}
        </div>
        <div className="grid gap-1">
          <p className="font-medium">Historique d'un joueur</p>
          <p className="text-muted-foreground">
            Par défaut, <code>GET /players/{'{username}'}</code> renvoie uniquement les{' '}
            <strong>30 derniers jours</strong> d'historique. Pour une autre période, ajoutez les
            paramètres <code>from</code> et <code>to</code> au format <code>YYYY-MM-DD</code>. Sans{' '}
            <code>to</code>, la date de fin est aujourd'hui.
          </p>
          <pre className="bg-muted rounded-md p-3 overflow-x-auto">
            <code>{`curl -H "X-API-Key: pgb_xxxxxxxx" "${API_BASE_URL}/players/Notch?from=2025-01-01&to=2025-06-30"`}</code>
          </pre>
        </div>
        <p className="text-muted-foreground">
          Chaque clé a une limite de requêtes. Les en-têtes <code>X-RateLimit-Limit</code> et{' '}
          <code>X-RateLimit-Remaining</code> indiquent votre quota. Au-delà, l'API répond{' '}
          <code>429</code> avec les en-têtes <code>Retry-After</code> (en secondes) et{' '}
          <code>X-RateLimit-Reset</code>.
        </p>
      </CardContent>
    </Card>
  )
}

function ApiKeyItem({ apiKey }: { apiKey: ApiKey }) {
  const [generatedKey, setGeneratedKey] = React.useState<string | null>(null)
  const [loading, setLoading] = React.useState(false)
  const [copied, setCopied] = React.useState(false)
  const [, copy] = useCopyToClipboard()

  const generate = async () => {
    setLoading(true)
    try {
      const result = await client.post('/developers/keys/:id/regenerate', {
        params: { id: apiKey.id },
      })
      setGeneratedKey(result.key)
    } catch (error: unknown) {
      let message = 'Impossible de générer la clé'
      if (error instanceof HTTPError) {
        const body = await error.response.json<{ message?: string }>()
        message = body.message || message
      }
      toast.error(message)
    } finally {
      setLoading(false)
    }
  }

  const handleCopy = (text: string) => {
    copy(text).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }

  return (
    <Card className="p-0">
      <CardContent className="p-4 grid gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <KeyRoundIcon className="size-4" />
            <span className="font-semibold">{apiKey.name}</span>
            <ApiKeyStatusBadge status={apiKey.status} />
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            {apiKey.status === 'approved' && <span>{formatRateLimit(apiKey.rateLimit)}</span>}
            {apiKey.status === 'approved' && <span>· {apiKey.requestCount} requêtes</span>}
          </div>
        </div>
        <p className="text-sm text-muted-foreground whitespace-pre-line">{apiKey.description}</p>

        {apiKey.status === 'rejected' && apiKey.rejectReason && (
          <Alert variant="destructive">
            <AlertDescription>Motif du refus : {apiKey.rejectReason}</AlertDescription>
          </Alert>
        )}

        {apiKey.status === 'approved' && generatedKey && (
          <Alert variant="warning">
            <AlertTitle>Copiez votre clé maintenant</AlertTitle>
            <AlertDescription>
              Elle ne sera plus jamais affichée. En cas de perte, régénérez-la.
              <div className="flex items-center gap-2 mt-2 w-full">
                <code className="text-foreground bg-muted rounded px-2 py-1 break-all">
                  {generatedKey}
                </code>
                <Button size="icon" variant="tertiary" onClick={() => handleCopy(generatedKey)}>
                  {copied ? <CheckIcon className="text-emerald-500" /> : <CopyIcon />}
                </Button>
              </div>
            </AlertDescription>
          </Alert>
        )}

        <div className="flex flex-wrap items-center justify-end gap-2">
          {apiKey.status === 'approved' && apiKey.keyPrefix && !generatedKey && (
            <code className="text-sm text-muted-foreground mr-auto">{apiKey.keyPrefix}…</code>
          )}
          {apiKey.status === 'approved' &&
            (apiKey.hasKey || generatedKey ? (
              <RegenerateDialog onConfirm={generate} disabled={loading} />
            ) : (
              <Button size="sm" variant="secondary" onClick={generate} disabled={loading}>
                <KeyRoundIcon />
                Générer ma clé
              </Button>
            ))}
          {apiKey.status === 'pending' && (
            <Button size="sm" variant="ghost" asChild>
              <Link
                href={`/developers/keys/${apiKey.id}`}
                method="delete"
                as="button"
                preserveScroll
                onSuccess={() => toast.success('Demande annulée')}
              >
                <Trash2Icon />
                Annuler la demande
              </Link>
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

function RegenerateDialog({ onConfirm, disabled }: { onConfirm: () => void; disabled: boolean }) {
  const [open, setOpen] = React.useState(false)

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger asChild>
        <Button size="sm" variant="tertiary" disabled={disabled}>
          <RefreshCwIcon />
          Régénérer
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Régénérer la clé ?</AlertDialogTitle>
          <AlertDialogDescription>
            L'ancienne clé cessera de fonctionner immédiatement.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Annuler</AlertDialogCancel>
          <Button
            variant="secondary"
            onClick={() => {
              setOpen(false)
              onConfirm()
            }}
          >
            Régénérer
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

function RequestForm() {
  const form = useForm({ name: '', description: '', website: '' })

  const onSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    form.post('/developers/keys', {
      preserveScroll: true,
      onSuccess: () => {
        form.reset()
        toast.success('Demande envoyée, le staff va l’examiner')
      },
    })
  }

  return (
    <Card className="bg-background gap-4">
      <CardHeader className="flex-col">
        <CardTitle>Demander une clé</CardTitle>
        <CardDescription>
          Présentez votre projet : le staff valide chaque demande manuellement.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} className="grid gap-3">
          <FormItem>
            <FormLabel htmlFor="name">Nom du projet</FormLabel>
            <Input
              id="name"
              name="name"
              value={form.data.name}
              maxLength={64}
              onChange={(event) => form.setData('name', event.target.value)}
            />
            <FormMessage message={form.errors.name} />
          </FormItem>
          <FormItem>
            <FormLabel htmlFor="description">Utilisation prévue</FormLabel>
            <Textarea
              id="description"
              name="description"
              value={form.data.description}
              maxLength={1000}
              placeholder="Ex : un bot Discord pour ma faction qui affiche les stats des membres…"
              onChange={(event) =>
                form.setData('description', (event.target as HTMLTextAreaElement).value)
              }
            />
            <FormMessage message={form.errors.description} />
          </FormItem>
          <FormItem>
            <FormLabel htmlFor="website">Lien du projet (optionnel)</FormLabel>
            <Input
              id="website"
              name="website"
              type="url"
              placeholder="https://…"
              value={form.data.website}
              onChange={(event) => form.setData('website', event.target.value)}
            />
            <FormMessage message={form.errors.website} />
          </FormItem>
          <div className="flex justify-end">
            <Button variant="secondary" disabled={form.processing}>
              Envoyer la demande
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
