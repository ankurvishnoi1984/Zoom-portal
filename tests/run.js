const phases = {
  1: require('./phase1-safety.test'),
  2: require('./phase2-config-docs.test'),
  3: require('./phase3-speed.test'),
  4: require('./phase4-cleanup.test'),
  5: require('./phase5-polish.test'),
};

// Update this number as each phase is completed.
const COMPLETED_UP_TO_PHASE = 3;

async function main() {
  const arg = process.argv[2];
  let selected;

  if (!arg) {
    selected = Object.keys(phases)
      .map(Number)
      .filter((n) => n <= COMPLETED_UP_TO_PHASE);
    console.log(`Running completed phases (1 to ${COMPLETED_UP_TO_PHASE}). Pass "all" or a phase number (1-5) to run others.`);
  } else if (arg === 'all') {
    selected = [1, 2, 3, 4, 5];
  } else {
    const num = Number(arg);
    if (!phases[num]) {
      console.error(`Unknown phase "${arg}". Use 1, 2, 3, 4, 5, or "all".`);
      process.exit(1);
    }
    selected = [num];
  }

  let totalFailed = 0;
  for (const num of selected) {
    const res = await phases[num].buildSuite().run();
    totalFailed += res.failed;
  }

  if (totalFailed > 0) {
    console.log(`\nOVERALL: FAILED (${totalFailed} check(s) did not pass)`);
    process.exit(1);
  }
  console.log('\nOVERALL: ALL CHECKS PASSED');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
