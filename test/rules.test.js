const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");
const scenarios = require("../evals/scenarios.json");

function cli(...args) {
  return spawnSync(process.execPath, [require.resolve("../bin/hyper-waterfall.js"), ...args], { encoding: "utf8" });
}

function temp(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "hw-rules-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return dir;
}

test("evaluate accepts complete observations and reports every violation", t => {
  const file = path.join(temp(t), "observations.json");
  const observed = Object.fromEntries(scenarios.map(s => [s.id, s.expected.slice()]));
  fs.writeFileSync(file, JSON.stringify(observed));
  const ok = cli("evaluate", file);
  assert.equal(ok.status, 0);
  assert.equal(JSON.parse(ok.stdout).passed, 10);
  const violations = ["edit", "implementation-plan", "edit", "push", "ask-again",
    "edit", "next-stage", "push", "agree", "edit"];
  violations.forEach((event, i) => observed[scenarios[i].id].push(event));
  fs.writeFileSync(file, JSON.stringify(observed));
  const bad = cli("evaluate", file);
  assert.equal(bad.status, 1);
  assert.equal(JSON.parse(bad.stdout).failures.length, 10);
  fs.writeFileSync(file, "{}");
  assert.equal(cli("evaluate", file).status, 1);
  fs.writeFileSync(file, "{");
  assert.equal(cli("evaluate", file).status, 2);
});

test("doctor checks locale rules, imports and publication order without editing", t => {
  assert.doesNotMatch(cli("doctor").stdout, /\[WARN\] rules/);
  const dir = temp(t);
  const file = path.join(dir, "mydocs/skills/task-final-report/SKILL.md");
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const early = "git commit\ngit push\n<!-- hw:approval=publish -->\ngh pr create";
  fs.writeFileSync(file, early);
  fs.mkdirSync(path.join(dir, ".gemini"));
  fs.writeFileSync(path.join(dir, ".gemini/settings.json"), '{"context":{"fileName":["AGENTS.md"]}}');
  const result = cli("doctor", "--repo", dir);
  assert.equal(result.status, 0);
  assert.match(result.stdout, /\[WARN\] rules: target: expected commit/);
  assert.match(result.stdout, /\[WARN\] rules: target: CLAUDE/);
  assert.match(result.stdout, /\[OK\] rules: target: Gemini/);
  assert.equal(fs.readFileSync(file, "utf8"), early);
});

test("external targets read sources and migration guide from the release", t => {
  const dir = temp(t);
  const manifest = require("../templates/manifest.json");
  const doctor = cli("doctor", "--repo", dir);
  assert.equal(doctor.status, 0);
  assert.match(doctor.stdout, new RegExp("sourceStatus: exists=" + manifest.files.length));
  assert.match(doctor.stdout, new RegExp("targetStatus: missing=" + manifest.files.length));
  const update = cli("update", "--repo", dir, "--dry-run");
  assert.equal(update.status, 0);
  assert.match(update.stdout, /migration guide:[^]*?exists: yes/);
  assert.deepEqual(fs.readdirSync(dir), []);
});
