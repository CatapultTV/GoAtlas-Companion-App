const { spawn } = require("node:child_process");
const waitOn = require("wait-on");

const npmCommand = process.platform === "win32" ? "npm.cmd" : "npm";
const vite = spawn(npmCommand, ["run", "dev"], { stdio: "inherit" });
let electron;

function stop() {
  vite.kill();
  if (electron) electron.kill();
}

process.on("SIGINT", stop);
process.on("SIGTERM", stop);

waitOn({ resources: ["http://127.0.0.1:5173"], timeout: 30000 })
  .then(() => {
    const electronCommand = process.platform === "win32" ? "node_modules/.bin/electron.cmd" : "node_modules/.bin/electron";
    electron = spawn(electronCommand, ["."], { stdio: "inherit", shell: process.platform === "win32" });
    electron.on("exit", (code) => {
      vite.kill();
      process.exit(code ?? 0);
    });
  })
  .catch((error) => {
    console.error("Vite did not become ready:", error);
    stop();
    process.exit(1);
  });

vite.on("exit", (code) => {
  if (code !== 0 && code !== null) {
    if (electron) electron.kill();
    process.exit(code);
  }
});
