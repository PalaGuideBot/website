import vine from '@vinejs/vine'

export const apiKeyStatuses = ['pending', 'approved', 'rejected', 'revoked'] as const

export type ApiKeyStatus = (typeof apiKeyStatuses)[number]

const rateLimitSchema = vine.object({
  max: vine.number().withoutDecimals().min(1).max(100_000),
  window: vine.number().withoutDecimals().min(1).max(86_400),
})

export const apiKeySchema = vine.object({
  id: vine.string(),
  name: vine.string(),
  description: vine.string(),
  website: vine.string().nullable(),
  discordId: vine.string(),
  username: vine.string(),
  status: vine.enum(apiKeyStatuses),
  scopes: vine.array(vine.string()),
  rateLimit: rateLimitSchema.clone(),
  keyPrefix: vine.string().nullable(),
  hasKey: vine.boolean(),
  rejectReason: vine.string().nullable(),
  reviewedBy: vine.string().nullable(),
  reviewedAt: vine.string().nullable(),
  lastUsedAt: vine.string().nullable(),
  requestCount: vine.number(),
  createdAt: vine.string(),
  updatedAt: vine.string(),
})

export const apiKeyValidator = vine.compile(apiKeySchema.clone())

export const apiKeysValidator = vine.compile(vine.array(apiKeySchema.clone()))

export const generatedApiKeyValidator = vine.compile(
  vine.object({
    ...apiKeySchema.getProperties(),
    key: vine.string(),
  })
)

export const apiKeyScopesValidator = vine.compile(
  vine.array(
    vine.object({
      name: vine.string(),
      method: vine.string(),
      path: vine.string(),
      description: vine.string(),
    })
  )
)

/* Forms */

export const apiKeyRequestValidator = vine.compile(
  vine.object({
    name: vine.string().trim().minLength(2).maxLength(64),
    description: vine.string().trim().minLength(10).maxLength(1000),
    website: vine.string().trim().url().maxLength(255).nullable().optional(),
  })
)

export const approveApiKeyFormValidator = vine.compile(
  vine.object({
    scopes: vine.array(vine.string()).minLength(1),
    rateLimit: rateLimitSchema.clone(),
  })
)

export const rejectApiKeyFormValidator = vine.compile(
  vine.object({
    reason: vine.string().trim().maxLength(500).optional(),
  })
)

export const updateApiKeyFormValidator = vine.compile(
  vine.object({
    name: vine.string().trim().minLength(2).maxLength(64),
    description: vine.string().trim().minLength(1).maxLength(1000),
    scopes: vine.array(vine.string()),
    rateLimit: rateLimitSchema.clone(),
  })
)
