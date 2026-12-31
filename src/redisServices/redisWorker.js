import { Worker } from "bullmq";
import { createWorkerConnection, queueConnection } from "../redisConn.js";
import { sendMail } from "../mailTransporter.js";
import { BootRemoteServer } from "../services/tryBoot.js";

const workerConnection = createWorkerConnection();

const emailWorker = new Worker(
    "email-queue",
    async (job) => {
        console.log("Processing job:", job.id, job.data);
        const {
            name,
            serverName,
            host,
            port,
            password,
            username,
            path,
            startCommand
        } = job.data;
        switch (name) {
            case "server-down":
                await sendMail({ serverName, message: "🚨 Server Down Alert:", status: "Down" });
                if (host) {
                    setTimeout(() => {
                        BootRemoteServer({ host: host, port: port || 22, password: password, username: username, remotedir: path, startcmds: startCommand });
                    }, 2000);
                }
                break;
            case "server-error":
                await sendMail({ serverName, message: "🚨 Server Down Alert:", status: "Down" });
                if (host) {
                    setTimeout(() => {
                        BootRemoteServer({ host: host, port: port || 22, password: password, username: username, remotedir: path, startcmds: startCommand });
                    }, 2000);
                }
                break;
            case "server-up":
                await sendMail({ serverName, message: "💚 Server Up Alert:", status: "Server Up" })
                break
        }
    },
    { connection: workerConnection }
)

async function shutDown() {
    console.log("Shutting down");
    await emailWorker.close();
    await workerConnection.quit();
    await queueConnection.quit();
    process.exit(0)
}

emailWorker.on("ready", () => console.log("[worker] ready on email-queue"));
emailWorker.on("active", (job) => console.log("[worker] active", job.id, job.data?.name));
emailWorker.on("completed", (job) => console.log("[worker] completed", job.id));
emailWorker.on("failed", (job, err) => console.error("[worker] failed", job?.id, err));
emailWorker.on("error", (err) => console.error("[worker] error", err));

process.on("SIGINT", shutDown);
process.on("SIGTERM", shutDown)