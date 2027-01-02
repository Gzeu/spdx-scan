# SPDX Scan

[![CI](https://github.com/gzeu/spdx-scan/actions/workflows/ci.yml/badge.svg)](https://github.com/gzeu/spdx-scan/actions/workflows/ci.yml)
[![Node.js 20+](https://img.shields.io/badge/Node.js-20%2B-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![Zero dependencies](https://img.shields.io/badge/dependencies-0-brightgreen)](package.json)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

> Scan source files or manifests for SPDX license identifiers and flag copyleft or unlicensed dependencies.

![Workbench](assets/screenshot-desktop.png)

_Interactive workbench — open `index.html` or enable GitHub Pages._

## Features

- Extracts SPDX-License-Identifier and license: fields
- Tally of identifiers with frequency
- Flags GPL/AGPL/SSPL and UNLICENSED
- CI gate for policy violations

## Quick start

```bash
git clone https://github.com/gzeu/spdx-scan.git
cd spdx-scan
npm test
node cli.js --help
```

## Usage

Analyze a file or stdin (text or JSON):

```bash
node cli.js sample.txt
node cli.js - --json < input.txt
node cli.js sample.txt --strict
```

Exit code is `1` in `--strict` mode when a `high` severity finding is present, otherwise `0`.

### CLI

```bash
node cli.js <path|-> [--json] [--strict] [--max-lines N]
```

### Library API

```js
import { analyze, formatText, formatJson } from "./src/core.js";

const report = analyze(sampleText);
console.log(formatText(report));
console.log(formatJson(report));
```

## Browser workbench

Open `index.html` locally (or enable GitHub Pages) for the interactive, offline workbench. No data leaves your browser.

## Development

```bash
npm test
```

## License

MIT — see [LICENSE](LICENSE). Security policy: [SECURITY.md](SECURITY.md).
## Architecture & system contract

This repository uses the v2 modular system layout:

- Pure pipeline: ingest → normalize → rules → score → report → baseline diff
- Modules: `src/rules.js` (rule registry), `src/engine.js` (deterministic engine), `src/report.js` (formatters + diff), `src/core.js` (public facade)
- CLI subcommands: `analyze`, `check`, `diff`, `fmt`, `init`, `help` with `--json`, `--strict`, `--format`, `--baseline`, `--max-lines`
- Machine-readable reports: versioned JSON, text, Markdown and SARIF
- Offline browser workbench with Analyze / Findings / Baseline / Report tabs sharing the same core as the CLI
- Full design, data contract and test matrix: `ARCHITECTURE.md` and `docs/SPEC.md`
