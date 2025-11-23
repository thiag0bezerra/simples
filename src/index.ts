import { serve } from '@hono/node-server'
import { Hono } from 'hono'
import { env } from './infrastructure/config/env'

const app = new Hono()

app.get('/', (c) => {
  return c.json({ 
    message: 'Hello Hono!',
    environment: env.NODE_ENV
  })
})

serve({
  fetch: app.fetch,
  port: env.PORT
}, (info) => {
  console.log(`Server running on http://localhost:${info.port}`)
  console.log(`Environment: ${env.NODE_ENV}`)
})
