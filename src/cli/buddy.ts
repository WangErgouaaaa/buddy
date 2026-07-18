#!/usr/bin/env node

const subcommand = process.argv[2];

if (!subcommand || subcommand === '--help' || subcommand === '-h') {
  console.log(`Usage: buddy <command>

Commands:
  doctor    Run diagnostics on your Buddy installation
  graph     Generate an interactive reasoning graph
  onboard   Interactive onboarding wizard`);
  process.exit(0);
}

if (subcommand === 'doctor') {
  await import('./doctor-cli.js');
} else if (subcommand === 'graph') {
  const graphArgs = process.argv.slice(3);
  if (graphArgs.includes('--help') || graphArgs.includes('-h')) {
    console.log(`Usage: buddy graph [session-id] [--out <path>] [--open]

Generate an interactive HTML view of Buddy's reasoning graph.`);
    process.exit(0);
  }
  const { runGraphCommand } = await import('./graph-cli.js');
  process.exit(runGraphCommand(graphArgs));
} else if (subcommand === 'onboard') {
  await import('./onboard.js');
} else {
  console.error(`Unknown command: ${subcommand}\nRun "buddy --help" for usage.`);
  process.exit(1);
}
