
import { Client } from "ssh2";

function shellQuote(value) {
    return `'${String(value).replace(/'/g, "'\\''")}'`;
}

function formatCommands(commands = []) {
    if (!Array.isArray(commands)) return [];

    return commands
        .map((cmd) => cmd.trim())
        .filter(Boolean)
        .map((cmd) => {
            // Run commands ending in & as detached background processes.
            if (cmd.endsWith("&")) {
                const clean = cmd
                    .replace(/^nohup\s+/i, "")
                    .replace(/\s*&$/, "")
                    .trim();

                return `nohup ${clean} > server.log 2>&1 < /dev/null &`;
            }

            return cmd;
        });
}

export const BootRemoteServer = ({
    host,
    port = 22,
    password,
    username,
    remotedir,
    startcmds
}) => {
    return new Promise((resolve, reject) => {
        const conn = new Client();

        conn.on("ready", () => {
            console.log(`Connected to host: ${host}`);

            const commands = formatCommands(startcmds);

            if (commands.length === 0) {
                conn.end();
                reject(new Error("No startup commands provided"));
                return;
            }

            // Use newlines instead of joining background commands with &&.
            const command = [
                `cd ${shellQuote(remotedir)} || exit 1`,
                ...commands,
                `printf '%s\\n' 'Boot command submitted'`
            ].join("\n");

            conn.exec(command, (err, stream) => {
                if (err) {
                    conn.end();
                    reject(err);
                    return;
                }

                let output = "";

                stream.on("data", (data) => {
                    output += data.toString();
                });

                stream.stderr.on("data", (data) => {
                    output += data.toString();
                });

                stream.on("close", (code) => {
                    conn.end();

                    if (code === 0) {
                        resolve(output.trim());
                    } else {
                        reject(
                            new Error(
                                `Remote command exited with code ${code}: ${output}`
                            )
                        );
                    }
                });
            });
        });

        conn.on("error", (err) => {
            reject(err);
        });

        conn.connect({
            host,
            port,
            username,
            password
        });
    });
};
