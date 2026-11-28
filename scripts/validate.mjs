#!/usr/bin/env node
import path from "node:path";
import { validateRepository } from "./lib/validate-repo.mjs";

const repoRoot = process.argv[2] ? path.resolve(process.argv[2]) : process.cwd();
const result = validateRepository(repoRoot);

if (result.ok) {
  console.log("Tier 1 validation passed.");
  process.exit(0);
}

console.error(`Tier 1 validation failed with ${result.errors.length} error(s):`);
for (const err of result.errors) {
  console.error(`- [${err.check}] ${err.file}: ${err.message}`);
}
process.exit(1);
