export const PORT = 3115
// export const mailIds = ["ish622@gmail.com", "prashantsinghrajput56@gmail.com", "nisar4656@gmail.com"]
export const mailIds = ["prashantsinghrajput56@gmail.com"]
export const senderMailId = "ishtyak@saja.biz"
export const user = "1503astroboy@gmail.com"
export const pass = "dbci gamc rwey zyzs"
export const checkServers = [
    {
        name: "saja",
        api: "https://api.saja.biz/saja/checkHealth",
        host: "103.50.161.67",
        username: "root",
        password: "l;hHE*o2m)4o",
        port: 22,
        path: "/root/apache-tomcat-10.1.34/bin",
        startCommand: ["./startup.sh"],
        stopCommand: ["./shutdown.sh"]
    },
    {
        name: "saja-python-job",
        api: "http://saja.biz:8000/api/health/",
        host: "103.50.161.67",
        username: "root",
        password: "l;hHE*o2m)4o",
        port: 22,
        path: "/root/saja_analytics",
        startCommand: [
            "nohup python3 manage.py runserver 0.0.0.0:8000 > server.log 2>&1 < /dev/null &"
        ],
        stopCommand: []
    }
]