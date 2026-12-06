import { inject } from '@adonisjs/core'
import { Exception } from '@adonisjs/core/exceptions'
import { HttpContext } from '@adonisjs/core/http'
import { errors } from '@vinejs/vine'

import { ApiService } from '#core/services/api'
import { apiKeyRequestValidator } from '#staff/validators/api_key_validator'

/**
 * Public API: users ask for an API key, then generate it once approved by the staff.
 */
@inject()
export default class DeveloperController {
  constructor(private api: ApiService) {}

  async index({ inertia, auth }: HttpContext) {
    const [apiKeys, scopes] = await Promise.all([
      this.api.getApiKeys({ discordId: auth!.user.id }),
      this.api.getApiKeyScopes(),
    ])

    return inertia.render('developers/index', { apiKeys, scopes })
  }

  async create({ request, response, auth }: HttpContext) {
    const payload = await request.validateUsing(apiKeyRequestValidator)

    try {
      await this.api.createApiKey({
        ...payload,
        website: payload.website || null,
        discordId: auth!.user.id,
        username: auth!.user.globalName,
      })
    } catch (error: unknown) {
      // Show the "too many keys" error under the form
      if (error instanceof Exception && error.code === 'E_API_KEY_LIMIT') {
        throw new errors.E_VALIDATION_ERROR([
          { field: 'name', message: error.message, rule: 'api' },
        ])
      }
      throw error
    }

    return response.redirect().back()
  }

  /**
   * Returns the plain key as JSON: it is shown only once in the page.
   */
  async regenerate({ params, response, auth }: HttpContext) {
    const result = await this.api.regenerateApiKey(params.id, auth!.user.id)
    return response.ok({ key: result.key, keyPrefix: result.keyPrefix })
  }

  async destroy({ params, response, auth }: HttpContext) {
    const apiKeys = await this.api.getApiKeys({ discordId: auth!.user.id })
    const apiKey = apiKeys.find((item) => item.id === params.id)

    if (!apiKey) {
      throw new Exception('Clé introuvable', { status: 404 })
    }

    await this.api.deleteApiKey(apiKey.id, auth!.user.id)

    return response.redirect().back()
  }
}
