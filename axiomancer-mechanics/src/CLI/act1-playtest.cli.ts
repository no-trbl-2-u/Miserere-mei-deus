/**
 * Act 1 playtest CLI — every ledger fight with the fixture that opens it.
 *
 * `--json` prints the list and nothing else; `scripts/combat-playtest.mjs`
 * (the `/combat-playtest` command's sheet) reads it. Without `--json` it
 * prints one line per fight. It measures nothing.
 *
 * Usage:
 *   npm run act1-playtest
 *   npm run act1-playtest -- --json
 */

import { act1PlaytestFights } from '../Game/act1-playtest';

if (require.main === module) {
    const fights = act1PlaytestFights();
    if (process.argv.includes('--json')) {
        process.stdout.write(`${JSON.stringify(fights)}\n`);
    } else {
        for (const f of fights) {
            const door = f.isBoss ? ' (door)' : '';
            process.stdout.write(`${(f.fight + door).padEnd(36)} L${f.playerLevel} v L${f.enemyLevel}  ${f.map}\n`);
        }
    }
}
