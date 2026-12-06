import { inject } from '@adonisjs/core'
import { HttpContext } from '@adonisjs/core/http'

import { ApiService } from '#core/services/api'
import {
  approveApiKeyFormValidator,
  rejectApiKeyFormValidator,
  updateApiKeyFormValidator,
} from '#staff/validators/api_key_validator'

@inject()
export default class ApiKeyController {
  constructor(private api: ApiService) {}

  async index({ inertia }: HttpContext) {
    const [apiKeys, scopes] = await Promise.all([this.api.getApiKeys(), this.api.getApiKeyScopes()])

    return inertia.render('staff/api_keys/index', { apiKeys, scopes })
  }

  async approve({ request, response, params, auth }: HttpContext) {
    const payload = await request.validateUsing(approveApiKeyFormValidator)
    await this.api.approveApiKey(params.id, { ...payload, reviewedBy: auth!.user.globalName })

    return response.redirect().back()
  }

  async reject({ request, response, params, auth }: HttpContext) {
    const payload = await request.validateUsing(rejectApiKeyFormValidator)
    await this.api.rejectApiKey(params.id, {
      reason: payload.reason || null,
      reviewedBy: auth!.user.globalName,
    })

    return response.redirect().back()
  }

  async revoke({ response, params, auth }: HttpContext) {
    await this.api.revokeApiKey(params.id, { reviewedBy: auth!.user.globalName })

    return response.redirect().back()
  }

  async update({ request, response, params }: HttpContext) {
    const payload = await request.validateUsing(updateApiKeyFormValidator)
    await this.api.updateApiKey(params.id, payload)

    return response.redirect().back()
  }

  async destroy({ response, params }: HttpContext) {
    await this.api.deleteApiKey(params.id)

    return response.redirect().back()
  }
}
