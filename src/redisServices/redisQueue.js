import { Queue } from "bullmq";
import { queueConnection } from "../redisConn.js"

const delayTime = 1000;

export const emailQueue = new Queue("email-queue", {
    connection: queueConnection,
    defaultJobOptions: {
        attempts: 3,
        backoff: { type: 'exponential', delay: delayTime },
        removeOnComplete: true,
        removeOnFail: 50,
    },
})