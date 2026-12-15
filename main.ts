// One Spreadsheet Formula That Saves an Hour — entry program.
// Writes the entry text to /output/entry.txt (MAKEFUN_OUTPUT_DIR overrides
// the output directory outside the grader). The formula below is the
// "unmatched list": instead of eyeballing two columns for an hour, one
// spill formula rebuilds the follow-up list live as rows get fixed.

import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const ENTRY = `THE UNMATCHED LIST: stop reconciling by eye

Paste into Google Sheets (bank IDs in A, ledger IDs in C):
=IFERROR(UNIQUE(FILTER(A2:A,ISNA(MATCH(A2:A,C2:C,0)),A2:A<>"")),"✓ All matched")

It spills every bank ID with no ledger twin — your follow-up list,
rebuilt live as you fix rows. No helper column, no sorting.

Example — A (bank): TX-104, TX-101, TX-109, TX-112
          C (ledger): TX-101, TX-112, TX-120
Result spills: TX-104
               TX-109

Use it when: month-end reconciliation, invoice-vs-payment matching,
or finding signups that never reached the CRM.

Error checklist:
• #REF! — something sits below the formula; clear the spill area.
• A "matched" ID still lists — text vs number (00123 ≠ 123) or a
  trailing space; clean both columns.
• Everything lists — you pasted into Excel with ; separators; swap , for ;
• Duplicates in A appear once (UNIQUE) — count them separately if owed.
• Swap A and C to list ledger rows the bank never saw.
`;

class EntryCheck {
  text: string;
  constructor(text: string) {
    this.text = text;
  }
  get chars(): number {
    return [...this.text].length;
  }
  assertValid(): void {
    if (this.chars < 1 || this.chars > 1000) {
      throw new Error(`entry is ${this.chars} characters, cap is 1000`);
    }
    for (const part of ['=IFERROR(UNIQUE(FILTER(', 'Example', 'Use it when:', 'Error checklist:']) {
      if (!this.text.includes(part)) throw new Error(`missing part: ${part}`);
    }
  }
}

const check = new EntryCheck(ENTRY);
check.assertValid();

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, 'entry.txt'), ENTRY, 'utf8');
console.log(`wrote entry.txt (${check.chars} characters)`);
