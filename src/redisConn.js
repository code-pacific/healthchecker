import Redis, { MaxRetriesPerRequestError } from "ioredis";

const redisConfig = {
    host: "177.7.36.173",
    port: "6379",
    password: "Inforises@26048#",
    maxRetriesPerRequest: null,
    retryStrategy(times) {
        const delay = Math.min(times * 50, 2000)
        return delay
    }
}

const redisUrl = ""

// export const queueConnection = new Redis(redisUrl, { maxRetriesPerRequest: null });

export const queueConnection = new Redis(redisConfig);

queueConnection.on('connect', () => console.log('Redis Queue client connected'));
queueConnection.on('error', (err) => console.error('Redis Queue error:', err.message));

export function createWorkerConnection() {
    const connection = new Redis(redisConfig);
    connection.on('error', (err) => console.error('Redis Worker error:', err.message));
    return connection;
}