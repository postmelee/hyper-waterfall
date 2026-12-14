const fs = require("node:fs");

const name = "pre-push";
const summary = "Check a single approved task publication from a Git pre-push hook.";
const help = () => "Usage: hyper-waterfall pre-push <approval.json> <remote> <url>";

// Opt-in, restrictive mode. Never run git or interpret data as a shell command.
function run(args, io) {
  if (args.length === 1 && ["--help", "-h"].includes(args[0])) {
    io.stdout.write(help() + "\n");
    return 0;
  }
  try {
    const [file, remote, url] = args;
    if (args.length !== 3 || !file || !remote || !url) throw new Error();
    const input = fs.readFileSync(0, "utf8").trim();
    if (!input) return 0; // No ref updates.
    const fields = input.split(/\s+/);
    const [local, sha, target] = fields;
    const task = /^refs\/heads\/local\/task([1-9]\d*)$/.exec(local);
    if (fields.length !== 4 || !task || target !== "refs/heads/publish/task" + task[1] ||
        !/^(?:[a-f0-9]{40}|[a-f0-9]{64})$/.test(sha) || /^0+$/.test(sha)) {
      throw new Error();
    }
    const approval = JSON.parse(fs.readFileSync(file, "utf8"));
    if (approval.action !== "publish" || approval.remote !== remote || approval.url !== url ||
        approval.target !== target || approval.sha !== sha ||
        !Number.isSafeInteger(approval.expiresAt) || approval.expiresAt <= Date.now()) {
      throw new Error();
    }
    return 0;
  } catch {
    io.stderr.write("Push blocked. Check the approved task, revision, remote and expiry.\n");
    return 1;
  }
}

module.exports = { name, summary, help, run };
