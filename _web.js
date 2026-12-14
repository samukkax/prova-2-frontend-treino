import 'dotenv/config'
import express from 'express'
import fileUpload from 'express-fileupload'
import ParseCookiesMiddleware from './app/Http/Middlewares/ParseCookiesMiddleware.js'
import MetricsMiddleware from './app/Http/Middlewares/MetricsMiddleware.js'
import apiRouter from './routes/api.js'

const app = express()
const port = Number(process.env.NODE_WEB_PORT || 3000)

app.use(express.json())
app.use(express.urlencoded({ extended: true }))
app.use(fileUpload({ limits: { fileSize: 10 * 1024 * 1024 } }))
app.use(ParseCookiesMiddleware)
app.use(MetricsMiddleware)
app.use(apiRouter)

app.use((error, _request, response, _next) => {
    console.error('[nodeweb] Erro:', error.message)
    return response.status(error.status || 500).json({ error: error.message || 'Erro interno.' })
})

app.listen(port, () => console.log(`[nodeweb] API TreinoSquad rodando na porta ${port}`))
