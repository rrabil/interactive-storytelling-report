#!/usr/bin/env node
/**
 * Compares this repo with its two upstream repos: the Docs That Work kit and
 * the shared skills library. Reports two things for each one:
 *   1. Copied files that no longer match the original.
 *   2. Changes to the watched folders since the last commit Richard reviewed.
 *
 * Usage: node checks/kit-updates/check.mjs [--clones <folder>] [--report <file>]
 *   --clones  Folder with a full-history clone of each upstream repo, named
 *             after the repo (docs-that-work-kit, skills). Without it, the
 *             script clones both into a temporary folder.
 *   --report  Also write the Markdown report to this file.
 *
 * Exit codes: 0 = nothing new, 1 = something to review, 2 = the check itself
 * failed. Settings: sources.json. See README.md.
 */
import {execFileSync} from 'node:child_process';
import {existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..', '..');

const git = (dir, ...args) =>
  execFileSync('git', args, {cwd: dir, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024});

// Line endings can differ on Windows, so they don't count as a difference.
const read = (file) => readFileSync(file, 'utf8').replace(/\r\n/g, '\n');

export function checkSource(source, clone, root = ROOT) {
  const url = `https://github.com/${source.repo}`;
  const copies = source.copies.flatMap(({from, to}) => {
    const original = path.join(clone, from);
    const copy = path.join(root, to);
    if (!existsSync(original)) return [`\`${to}\`: the original, \`${from}\`, is gone from the source repo.`];
    if (!existsSync(copy)) return [`\`${to}\`: the copy is missing from this repo.`];
    if (read(original) !== read(copy)) return [`\`${to}\` no longer matches [\`${from}\`](${url}/blob/HEAD/${from}).`];
    return [];
  });
  const changes = git(clone, 'log', '--no-merges', '--format=%H%x1f%cs%x1f%s', `${source.reviewed}..HEAD`, '--', ...source.watch)
    .split('\n')
    .filter(Boolean)
    .map((line) => {
      const [sha, date, subject] = line.split('\x1f');
      return `${date}: [${subject}](${url}/commit/${sha})`;
    });
  return {source, url, head: git(clone, 'rev-parse', 'HEAD').trim(), copies, changes};
}

export function renderReport(results) {
  const out = [];
  for (const {source, url, head, copies, changes} of results) {
    out.push(`## ${source.name}`, '');
    if (!copies.length && !changes.length) {
      out.push('Nothing new.', '');
      continue;
    }
    if (copies.length) out.push('**Copied files that are out of date:**', '', ...copies.map((c) => `- ${c}`), '');
    if (changes.length) {
      out.push(
        `**Changes since the last review** ([compare](${url}/compare/${source.reviewed}...${head})):`,
        '',
        ...changes.map((c) => `- ${c}`),
        '',
        `After the review, set \`reviewed\` to \`${head}\` in \`checks/kit-updates/sources.json\`.`,
        '',
      );
    }
  }
  return out.join('\n');
}

function main(argv) {
  const option = (name) => {
    const i = argv.indexOf(`--${name}`);
    return i === -1 ? null : argv[i + 1];
  };
  const {sources} = JSON.parse(readFileSync(path.join(HERE, 'sources.json'), 'utf8'));
  const given = option('clones');
  const clones = given ? path.resolve(given) : mkdtempSync(path.join(tmpdir(), 'kit-updates-'));
  try {
    const results = sources.map((source) => {
      const clone = path.join(clones, source.repo.split('/')[1]);
      if (!given) git(clones, 'clone', '--quiet', `https://github.com/${source.repo}.git`, clone);
      return checkSource(source, clone);
    });
    const report = renderReport(results);
    console.log(report);
    if (option('report')) writeFileSync(option('report'), report);
    return results.some((r) => r.copies.length || r.changes.length) ? 1 : 0;
  } finally {
    if (!given) rmSync(clones, {recursive: true, force: true});
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    process.exitCode = main(process.argv.slice(2));
  } catch (error) {
    console.error(`The check could not run: ${error.message}`);
    process.exitCode = 2;
  }
}
