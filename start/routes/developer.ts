import router from '@adonisjs/core/services/router'

import { controllers } from '#generated/controllers'
import { middleware } from '#start/kernel'

router
  .group(() => {
    router.get('/', [controllers.Developer, 'index']).as('index')
    router.post('/keys', [controllers.Developer, 'create']).as('keys.create')
    router.post('/keys/:id/regenerate', [controllers.Developer, 'regenerate']).as('keys.regenerate')
    router.delete('/keys/:id', [controllers.Developer, 'destroy']).as('keys.destroy')
  })
  .prefix('developers')
  .as('developers')
  .middleware(middleware.auth())
