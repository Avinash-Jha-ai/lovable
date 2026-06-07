import amqplib from 'amqplib';

const QUEUE = 'auth_notification_queue';
let connection = null;
let channel = null;

async function initMQ() {
    if (channel) return channel;
    try {
        connection = await amqplib.connect(process.env.RABBITMQ_URL);
        channel = await connection.createChannel();
        await channel.assertQueue(QUEUE, { durable: true });
        console.log('RabbitMQ channel established');
        return channel;
    } catch (err) {
        console.error('Failed to connect to RabbitMQ:', err.message);
        connection = null;
        channel = null;
        return null;
    }
}

export async function sendAuthNotification(message) {
    const ch = await initMQ();
    if (ch) {
        ch.sendToQueue(
            QUEUE,
            Buffer.from(JSON.stringify(message)),
            { persistent: true }
        );
    } else {
        console.warn('Queue message dropped because RabbitMQ is offline:', message);
    }
}