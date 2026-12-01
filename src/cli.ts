import fs from 'fs';
import path from 'path';
import { buildDocument } from './html-helper';
import { buildOutputFilename } from './file-helper';

function usage(): void {
  console.log(`Usage: convert-md-to-html [options] <path/to/file.md>

Options:
  --safe                  Escape raw HTML from the Markdown source
  --lang <code>           Language of the document (default: en)
  --version, -v           Show version number
  --help, -h              Show help

Examples:
  convert-md-to-html doc.md
  convert-md-to-html --safe --lang pl doc.md`);
}

function fail(message: string): never {
  console.error(`Error: ${message}`);
  process.exit(1);
}

function describeError(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

interface CliOptions {
  filename?: string;
  safe: boolean;
  lang?: string;
}

function parseArgs(args: string[]): CliOptions {
  const options: CliOptions = { safe: false };

  for (let index = 0; index < args.length; index++) {
    const arg = args[index];

    if (arg === '--help' || arg === '-h') {
      usage();
      process.exit(0);
    } else if (arg === '--version' || arg === '-v') {
      console.log(require('../package.json').version);
      process.exit(0);
    } else if (arg === '--safe') {
      options.safe = true;
    } else if (arg === '--lang') {
      const value = args[++index];
      if (!value) {
        fail('--lang requires a value');
      }
      options.lang = value;
    } else if (arg.startsWith('-')) {
      fail(`unknown option "${arg}"`);
    } else if (options.filename) {
      fail(`unexpected argument "${arg}"`);
    } else {
      options.filename = arg;
    }
  }

  return options;
}

function main(): void {
  const { filename, safe, lang } = parseArgs(process.argv.slice(2));

  if (!filename) {
    usage();
    process.exit(1);
  }

  let text: string;
  try {
    text = fs.readFileSync(filename, 'utf-8');
  } catch (error) {
    fail(`cannot read input file: ${describeError(error)}`);
  }

  const extname = path.extname(filename);
  const html = buildDocument(text, {
    safe,
    lang,
    title: path.basename(filename, extname),
  });

  const outputFilename = buildOutputFilename(filename);
  const outputPath = path.join(path.dirname(filename), outputFilename);

  try {
    fs.writeFileSync(outputPath, html);
  } catch (error) {
    fail(`cannot write output file: ${describeError(error)}`);
  }

  console.log('Created:', outputFilename);
}

main();
