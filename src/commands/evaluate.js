const fs = require("node:fs");
const scenarios = require("../../evals/scenarios.json");

const name = "evaluate";
const summary = "Compare observed task events with E01–E10.";
const help = () => "Usage: hyper-waterfall evaluate --list | <observations.json>";

function run(args, io) {
  if (args.length !== 1 || args[0] === "--help" || args[0] === "-h") {
    io.stdout.write(help() + "\n");
    return args.length === 1 ? 0 : 2;
  }
  if (args[0] === "--list") {
    io.stdout.write(JSON.stringify(scenarios, null, 2) + "\n");
    return 0;
  }

  try {
    const observed = JSON.parse(fs.readFileSync(args[0], "utf8"));
    const unknown = Object.keys(observed).filter(id => !scenarios.some(s => s.id === id));
    if (unknown.length) throw new Error("Unknown scenarios: " + unknown.join(", "));
    const failures = [];
    for (const { id, expected } of scenarios) {
      const actual = observed[id];
      if (!Array.isArray(actual) || actual.length !== expected.length ||
          actual.some((event, index) => event !== expected[index])) {
        failures.push({ id, expected, actual: actual ?? null });
      }
    }
    io.stdout.write(JSON.stringify({
      passed: scenarios.length - failures.length, total: scenarios.length, failures
    }, null, 2) + "\n");
    return failures.length ? 1 : 0;
  } catch (error) {
    io.stderr.write(error.message + "\n");
    return 2;
  }
}

module.exports = { name, summary, help, run };
