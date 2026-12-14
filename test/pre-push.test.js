const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");

test("Git pre-push checks approval before changing a temporary bare remote", { skip: process.platform === "win32" }, t => {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), "hw-hook-"));
  t.after(() => fs.rmSync(cwd, { recursive: true, force: true }));
  function git(...args) {
    return spawnSync("git", ["-c", "user.name=Test", "-c", "user.email=test@example.org",
      "-c", "commit.gpgsign=false", ...args], { cwd, encoding: "utf8" });
  }
  function ok(...args) {
    const result = git(...args);
    assert.equal(result.status, 0, result.stderr);
    return result.stdout.trim();
  }
  const url = path.join(cwd, "remote.git");
  ok("init", "-b", "local/task17");
  ok("init", "--bare", url);
  ok("remote", "add", "origin", url);
  ok("config", "core.hooksPath", ".git/hooks");
  ok("commit", "--allow-empty", "-m", "first");
  const bin = require.resolve("../bin/hyper-waterfall.js");
  fs.writeFileSync(path.join(cwd, ".git/hooks/pre-push"),
    '#!/bin/sh\nexec "' + process.execPath + '" "' + bin + '" pre-push .git/approval.json "$@"\n', { mode: 0o755 });
  const ref = "local/task17:publish/task17";
  const deny = (...refs) => assert.match(git("push", "origin", ...refs).stderr, /Push blocked/);
  const sha = ok("rev-parse", "HEAD");
  const grant = changes => fs.writeFileSync(path.join(cwd, ".git/approval.json"), JSON.stringify({
    action: "publish", remote: "origin", url, target: "refs/heads/publish/task17",
    sha, expiresAt: Date.now() + 60000, ...changes
  }));
  deny(ref);
  grant({ expiresAt: 0 });
  deny(ref);
  grant({ url: "wrong" });
  deny(ref);
  grant({});
  deny("local/task17:publish/task18");
  deny(ref, "local/task17:main");
  assert.equal(ok("ls-remote", "origin"), "");
  ok("push", "origin", ref);
  ok("commit", "--allow-empty", "-m", "changed");
  deny(ref);
  deny(":publish/task17");
  assert.equal(ok("--git-dir", url, "rev-parse", "refs/heads/publish/task17"), sha);
});
