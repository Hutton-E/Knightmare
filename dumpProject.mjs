#!/usr/bin/env node
/**
 * dumpProject.mjs
 *
 * Walks the project directory and writes a single markdown file containing
 * a file tree + the contents of every text/source file, formatted so it's
 * easy to paste into a chat with an AI assistant.
 *
 * Usage:
 *   node scripts/dumpProject.mjs
 *   node scripts/dumpProject.mjs --out snapshot.md
 *   node scripts/dumpProject.mjs --root .
 */

import { promises as fs } from "fs";
import path from "path";

// ---- Config -----------------------------------------------------------

// Directories to skip entirely (never recurse into these)
const IGNORE_DIRS = new Set([
  "node_modules",
  ".git",
  "dist",
  "build",
  ".vite",
  ".vscode",
  ".idea",
]);

// File extensions we treat as text and include in full
const TEXT_EXTENSIONS = new Set([
  ".ts",
  ".tsx",
  ".js",
  ".jsx",
  ".mjs",
  ".cjs",
  ".json",
  ".html",
  ".css",
  ".scss",
  ".md",
  ".txt",
  ".yml",
  ".yaml",
]);

// Extensions we acknowledge exist (for the tree) but never dump content for
const BINARY_EXTENSIONS = new Set([
  ".png",
  ".jpg",
  ".jpeg",
  ".gif",
  ".webp",
  ".ico",
  ".wav",
  ".mp3",
  ".ogg",
  ".zip",
  ".ttf",
  ".otf",
  ".woff",
  ".woff2",
  ".svg", // treated as binary here since font/sprite svgs can be huge; flip to TEXT_EXTENSIONS if you want them included
]);

// Map extension -> markdown fence language
const LANG_MAP = {
  ".ts": "typescript",
  ".tsx": "tsx",
  ".js": "javascript",
  ".jsx": "jsx",
  ".mjs": "javascript",
  ".cjs": "javascript",
  ".json": "json",
  ".html": "html",
  ".css": "css",
  ".scss": "scss",
  ".md": "markdown",
  ".txt": "text",
  ".yml": "yaml",
  ".yaml": "yaml",
};

const MAX_FILE_BYTES = 200_000; // safety valve against accidentally huge text files

// ---- Helpers ------------------------------------------------------------

function parseArgs(argv) {
  const args = { root: ".", out: "project-snapshot.md" };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--root") args.root = argv[++i];
    if (argv[i] === "--out") args.out = argv[++i];
  }
  return args;
}

async function walk(dir, root, results) {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  // sort so output is stable/deterministic across runs
  entries.sort((a, b) => a.name.localeCompare(b.name));

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    const relPath = path.relative(root, fullPath).split(path.sep).join("/");

    if (entry.isDirectory()) {
      if (IGNORE_DIRS.has(entry.name)) continue;
      await walk(fullPath, root, results);
    } else {
      results.push(relPath);
    }
  }
}

function buildTree(paths) {
  // Flat sorted list of full relative paths. A "real" nested tree needs to
  // track parent/child relationships explicitly; a flat list avoids implying
  // false nesting from files just happening to sort next to each other.
  return paths
    .slice()
    .sort()
    .map((p) => "- " + p)
    .join("\n");
}

async function main() {
  const { root, out } = parseArgs(process.argv.slice(2));
  const absRoot = path.resolve(root);

  const allFiles = [];
  await walk(absRoot, absRoot, allFiles);

  const textFiles = [];
  const binaryFiles = [];
  const otherFiles = [];

  for (const relPath of allFiles) {
    if (relPath === out) continue; // don't include our own previous output

    const ext = path.extname(relPath).toLowerCase();
    if (TEXT_EXTENSIONS.has(ext)) textFiles.push(relPath);
    else if (BINARY_EXTENSIONS.has(ext)) binaryFiles.push(relPath);
    else otherFiles.push(relPath);
  }

  let output = "";
  output += `# Project Snapshot\n\n`;
  output += `Generated: ${new Date().toISOString()}\n\n`;

  output += `## File Tree\n\n\`\`\`\n${buildTree(allFiles)}\n\`\`\`\n\n`;

  if (binaryFiles.length > 0) {
    output += `## Binary / asset files (not included, listed for context)\n\n`;
    for (const f of binaryFiles) output += `- ${f}\n`;
    output += `\n`;
  }

  if (otherFiles.length > 0) {
    output += `## Other files (unrecognized extension, not included)\n\n`;
    for (const f of otherFiles) output += `- ${f}\n`;
    output += `\n`;
  }

  output += `## File Contents\n\n`;

  for (const relPath of textFiles) {
    const absPath = path.join(absRoot, relPath);
    const stat = await fs.stat(absPath);

    output += `### ${relPath}\n\n`;

    if (stat.size > MAX_FILE_BYTES) {
      output += `_Skipped: file is ${stat.size} bytes, over the ${MAX_FILE_BYTES} byte limit._\n\n`;
      continue;
    }

    const ext = path.extname(relPath).toLowerCase();
    const lang = LANG_MAP[ext] ?? "";
    const content = await fs.readFile(absPath, "utf8");

    output += `\`\`\`${lang}\n${content}\n\`\`\`\n\n`;
  }

  await fs.writeFile(path.join(absRoot, out), output, "utf8");
  console.log(
    `Wrote ${out} (${textFiles.length} files included, ${binaryFiles.length} assets listed)`,
  );
}

main().catch((err) => {
  console.error("dumpProject failed:", err);
  process.exit(1);
});
