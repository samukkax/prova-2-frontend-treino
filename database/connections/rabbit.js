import 'dotenv/config'
import amqplib from 'amqplib'

const state = { connection: null, channel: null }

const buildUrl = () => {
    const user = encodeURIComponent(process.env.RABBITMQ_USER || 'aluno')
    const pass = encodeURIComponent(process.env.RABBITMQ_PASSWORD || '123456')
    const host = process.env.RABBITMQ_HOST || 'rabbitmq_host'
    const port = Number(process.env.RABBITMQ_PORT || 5672)
    return `amqp://${user}:${pass}@${host}:${port}`
}

export async function getRabbitConnection() {
    if (state.connection) {
        return state.connection
    }
    state.connection = await amqplib.connect(buildUrl())
    state.connection.on('close', () => { state.connection = null; state.channel = null })
    state.connection.on('error', () => { state.connection = null; state.channel = null })
    return state.connection
}

export async function getRabbitChannel() {
    if (state.channel) {
        return state.channel
    }
    const conn = await getRabbitConnection()
    state.channel = await conn.createChannel()
    return state.channel
}

export async function publishToQueue(queueName, payload) {
    const ch = await getRabbitChannel()
    await ch.assertQueue(queueName, { durable: true })
    ch.sendToQueue(queueName, Buffer.from(JSON.stringify(payload)), { persistent: true })
}

export async function publishToExchange(exchangeName, payload) {
    const ch = await getRabbitChannel()
    await ch.assertExchange(exchangeName, 'fanout', { durable: false })
    ch.publish(exchangeName, '', Buffer.from(JSON.stringify(payload)))
}

export async function closeRabbit() {
    if (state.channel) {
        await state.channel.close()
        state.channel = null
    }
    if (state.connection) {
        await state.connection.close()
        state.connection = null
    }
}
