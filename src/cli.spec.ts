import fs from 'fs';
import path from 'path';
import { spawnSync } from 'child_process';
import { describe, it, expect, beforeEach, afterEach } from 'vitest';

const CLI = path.resolve(__dirname, '..', 'bin', 'cli.js');
const TMP_ROOT = path.resolve(__dirname, '..', 'tmp');
const OUTPUT_PATTERN = /^example-\d{4}-\d{2}-\d{2}-\d{2}-\d{2}-\d{2}\.html$/;

function run(args: string[], cwd: string) {
  return spawnSync(process.execPath, [CLI, ...args], {
    cwd,
    encoding: 'utf8',
  });
}

function outputFiles(dir: string): string[] {
  return fs.readdirSync(dir).filter((name) => name.endsWith('.html'));
}

describe('CLI', () => {
  let dir: string;

  beforeEach(() => {
    fs.mkdirSync(TMP_ROOT, { recursive: true });
    dir = fs.mkdtempSync(path.join(TMP_ROOT, 'cli-'));
    fs.writeFileSync(
      path.join(dir, 'example.md'),
      '# Zażółć <gęślą>\n\n<script>alert(1)</script>\n\n[x](javascript:alert(1))\n',
    );
  });

  afterEach(() => {
    fs.chmodSync(dir, 0o755);
    fs.rmSync(dir, { recursive: true, force: true });
  });

  it('should print help', () => {
    const result = run(['--help'], dir);
    expect(result.status).toBe(0);
    expect(result.stdout).toContain('--safe');
  });

  it('should create a full HTML document next to the source file', () => {
    const result = run(['example.md'], dir);
    expect(result.status).toBe(0);

    const files = outputFiles(dir);
    expect(files).toHaveLength(1);
    expect(files[0]).toMatch(OUTPUT_PATTERN);
    expect(result.stdout.trim()).toBe(`Created: ${files[0]}`);

    const html = fs.readFileSync(path.join(dir, files[0]), 'utf8');
    expect(html.startsWith('<!doctype html>')).toBe(true);
    expect(html).toContain('<meta charset="utf-8">');
    expect(html).toContain('<title>Zażółć &lt;gęślą&gt;</title>');
    expect(html).toContain('<script>alert(1)</script>');
  });

  it('should write the output next to a source file in another directory', () => {
    const sub = path.join(dir, 'docs');
    fs.mkdirSync(sub);
    fs.renameSync(path.join(dir, 'example.md'), path.join(sub, 'example.md'));

    const result = run([path.join('docs', 'example.md')], dir);
    expect(result.status).toBe(0);
    expect(outputFiles(sub)[0]).toMatch(OUTPUT_PATTERN);
  });

  it('should use the file name as the title when there is no heading', () => {
    fs.writeFileSync(path.join(dir, 'example.md'), 'just text\n');
    expect(run(['example.md'], dir).status).toBe(0);
    const html = fs.readFileSync(path.join(dir, outputFiles(dir)[0]), 'utf8');
    expect(html).toContain('<title>example</title>');
  });

  it('should set the document language with --lang', () => {
    expect(run(['--lang', 'pl', 'example.md'], dir).status).toBe(0);
    const html = fs.readFileSync(path.join(dir, outputFiles(dir)[0]), 'utf8');
    expect(html).toContain('<html lang="pl">');
  });

  it('should strip raw HTML and dangerous links with --safe', () => {
    const result = run(['example.md', '--safe'], dir);
    expect(result.status).toBe(0);
    const html = fs.readFileSync(path.join(dir, outputFiles(dir)[0]), 'utf8');
    expect(html).not.toContain('<script>');
    expect(html).not.toContain('href="javascript:');
  });

  it('should exit with 1 and a one-line message when the input is missing', () => {
    const result = run(['missing.md'], dir);
    expect(result.status).toBe(1);
    expect(result.stderr.trim().split('\n')).toHaveLength(1);
    expect(result.stderr).toContain('missing.md');
    expect(result.stderr).not.toContain('    at ');
  });

  it.skipIf(process.platform === 'win32' || process.getuid?.() === 0)(
    'should exit with 1 and a one-line message when the output cannot be written',
    () => {
      fs.chmodSync(dir, 0o555);
      const result = run(['example.md'], dir);
      expect(result.status).toBe(1);
      expect(result.stdout).not.toContain('Created:');
      expect(result.stderr.trim().split('\n')).toHaveLength(1);
      expect(result.stderr).not.toContain('    at ');
    },
  );

  it('should exit with 1 on an unknown option', () => {
    const result = run(['--nope', 'example.md'], dir);
    expect(result.status).toBe(1);
  });
});
