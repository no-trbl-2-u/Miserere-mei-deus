/**
 * Free-lines CLI: writes the FREE-line floor report.
 *
 * Plays every lane card's FREE line in an empty and a primed fight and lists
 * what each did, the flags, and the cards whose FREE line does a different
 * effect from the PAID line, to `docs/reports/cards/free-lines.md`. A report,
 * not a gate.
 *
 * Usage:
 *   npm run free-lines -w axiomancer-mechanics
 */

import * as fs from 'fs';
import * as path from 'path';
import { freeLinesMarkdown } from '../Cards/card.free-lines';

const REPORT_PATH = path.resolve(__dirname, '../../../docs/reports/cards/free-lines.md');

if (require.main === module) {
    fs.mkdirSync(path.dirname(REPORT_PATH), { recursive: true });
    fs.writeFileSync(REPORT_PATH, freeLinesMarkdown(), 'utf-8');
    process.stdout.write(`wrote ${path.relative(process.cwd(), REPORT_PATH)}\n`);
}
