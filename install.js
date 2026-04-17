#!/usr/bin/env node

const fs = require("fs");
const path = require("path");
const os = require("os");
const { execSync } = require("child_process");

const SKILLS_DIR = path.join(os.homedir(), ".claude", "skills");
const SKILL_FILE = path.join(__dirname, "juno-hpc.skill");
const DEST_DIR = path.join(SKILLS_DIR, "juno-hpc");

console.log("Installing UTD Juno HPC skill for Claude Code...\n");

// Ensure ~/.claude/skills exists
if (!fs.existsSync(SKILLS_DIR)) {
  fs.mkdirSync(SKILLS_DIR, { recursive: true });
}

// Remove existing install if present
if (fs.existsSync(DEST_DIR)) {
  fs.rmSync(DEST_DIR, { recursive: true, force: true });
  console.log("Removed existing juno-hpc skill.");
}

fs.mkdirSync(DEST_DIR, { recursive: true });

// .skill files are zip archives — extract with unzip
try {
  execSync(`unzip -q "${SKILL_FILE}" -d "${SKILLS_DIR}"`, { stdio: "inherit" });
  console.log(`\nInstalled juno-hpc skill to: ${DEST_DIR}`);
  console.log("\nDone! Restart Claude Code to activate the skill.");
} catch (err) {
  console.error("Failed to extract skill file. Is 'unzip' installed?");
  console.error(err.message);
  process.exit(1);
}
