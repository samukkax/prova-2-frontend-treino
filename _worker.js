import 'dotenv/config'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { Command } from 'commander'
import loadJobs from './utils/loadJobs.js'
import { getRabbitChannel } from './database/connections/rabbit.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const program = new Command()
program.option('--queue <queue>', 'Nome da fila RabbitMQ para consumir').parse(process.argv)

const queueName = program.opts().queue
if (!queueName) {
    console.error('[worker] Informe --queue=<nome-da-fila>')
    process.exit(1)
}

const jobs = await loadJobs(path.join(__dirname, 'app', 'Jobs'))
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

async function connectWithRetry() {
    while (true) {
        try {
            return await getRabbitChannel()
        } catch (error) {
            console.log(`[worker:${queueName}] Aguardando RabbitMQ... (${error.message})`)
            await sleep(3000)
        }
    }
}

const ch = await connectWithRetry()
await ch.assertQueue(queueName, { durable: true })
ch.prefetch(1)
console.log(`[worker:${queueName}] Escutando fila com ${Object.keys(jobs).length} job(s) carregado(s).`)

ch.consume(queueName, async (raw) => {
    if (!raw) {
        return
    }
    try {
        const { job: jobName, payload } = JSON.parse(raw.content.toString())
        const handler = jobs[jobName]
        if (!handler) {
            console.warn(`[worker:${queueName}] Job desconhecido: ${jobName}`)
            ch.ack(raw)
            return
        }
        await handler.handle(payload)
        ch.ack(raw)
    } catch (error) {
        console.error(`[worker:${queueName}] Erro ao processar Job:`, error.message)
        ch.nack(raw, false, false)
    }
})
