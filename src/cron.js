import nodeCron from "node-cron";
import healthchecker from "./services/healthchecker.js";
import { checkServers } from "./config.js";
import { emailQueue } from "./redisServices/redisQueue.js";

export const downServers = new Set();

export const scheduler = () => {
    const time = "*/5 * * * *";

    nodeCron.schedule(time, async () => {
        // console.log("[scheduler] Running health checks...");

        for (const server of checkServers) {
            try {
                const isHealthy = await healthchecker.checkHealth(server.api);

                // console.log(`[health] ${server.name}: ${isHealthy}`);

                if (!isHealthy) {
                    // console.log(`[health] ${server.name} is down`);

                    if (downServers.has(server.name)) {
                        // console.log(`[health] ${server.name} already marked down`);
                        continue;
                    }

                    const queuePayload = {
                        name: "server-down",
                        serverName: server.name,
                        path: server.path,
                        startCommand: server.startCommand,
                        host: server.host,
                        port: server.port,
                        password: server.password,
                        username: server.username
                    };

                    await emailQueue.add("server-down", queuePayload);

                    downServers.add(server.name);

                    // console.log(`[scheduler] Down alert queued for ${server.name}`);
                }

                else {
                    // console.log(`[health] ${server.name} is healthy`);

                    if (downServers.has(server.name)) {
                        const queuePayload = {
                            name: "server-up",
                            serverName: server.name
                        };

                        await emailQueue.add("server-up", queuePayload);

                        downServers.delete(server.name);

                        // console.log(`[scheduler] Recovery alert queued for ${server.name}`);
                    }
                }

            } catch (error) {
                console.error(
                    `[scheduler] Health check failed for ${server.name}:`,
                    error.message
                );
            }
        }
    });
};