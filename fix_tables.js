const fs = require('fs');

// Priorities for each task ID
const PRIORITIES = {
  // Sprint 1 - Auth
  T01: 'HAUTE', T02: 'HAUTE', T03: 'MOYENNE',
  // Sprint 2 - Profil/Orgchart
  T04: 'HAUTE', T05: 'HAUTE', T06: 'HAUTE', T07: 'MOYENNE',
  // Sprint 3 - Admin
  T08: 'HAUTE', T09: 'HAUTE', T10: 'MOYENNE',
  // Sprint 4 - Projects/Teams
  T11: 'HAUTE', T12: 'HAUTE', T13: 'HAUTE', T14: 'MOYENNE',
  // Sprint 5 - Kanban/Tasks
  T15: 'HAUTE', T16: 'HAUTE', T17: 'HAUTE', T18: 'MOYENNE',
  // Sprint 6 - Gantt/Finance/Support
  T19: 'HAUTE', T20: 'HAUTE', T21: 'HAUTE', T22: 'MOYENNE',
  // Sprint 7 - Leave
  T23: 'HAUTE', T24: 'HAUTE', T25: 'HAUTE', T26: 'MOYENNE',
  // Sprint 8 - Performance
  T27: 'HAUTE', T28: 'HAUTE', T29: 'HAUTE', T30: 'MOYENNE',
  // Sprint 9 - HR Admin
  T31: 'HAUTE', T32: 'HAUTE', T33: 'MOYENNE',
  // Sprint 10 - AI
  T34: 'HAUTE', T35: 'HAUTE', T36: 'HAUTE', T37: 'MOYENNE',
  // Sprint 11 - BI/Messenger
  T38: 'HAUTE', T39: 'HAUTE', T40: 'HAUTE', T41: 'MOYENNE',
  // Sprint 12 - Notifications
  T42: 'HAUTE', T43: 'HAUTE', T44: 'HAUTE', T45: 'MOYENNE',
};

function fixTable(content) {
  // Match the entire 2-column sprint table block
  // Pattern: \begin{tabular}{|c|p{10cm}|} ... \end{tabular}
  const tableRegex = /(\s*\\begin\{tabular\}\{\|c\|p\{10cm\}\|\}[\s\S]*?\\end\{tabular\})/g;

  return content.replace(tableRegex, (match) => {
    // Change header format
    let result = match;

    // Replace tabular declaration
    result = result.replace(
      '\\begin{tabular}{|c|p{10cm}|}',
      '\\resizebox{\\textwidth}{!}{%\n    \\begin{tabular}{|c|p{8cm}|c|}'
    );

    // Replace header row (both blue and red headers)
    result = result.replace(
      /\\rowcolor\{(vermegblue|vermegred)\} \\textbf\{\\textcolor\{white\}\{ID\}\} & \\textbf\{\\textcolor\{white\}\{T[âa]che\}\} \\\\/,
      (m, color) => `\\rowcolor{${color}} \\textbf{\\textcolor{white}{ID}} & \\textbf{\\textcolor{white}{Tâche}} & \\textbf{\\textcolor{white}{Priorité}} \\\\`
    );

    // Add priority to each data row: `T01 & some text. \\` → `T01 & some text. & HAUTE \\`
    result = result.replace(
      /^\s*(T\d+) & (.*?) \\\\\s*$/gm,
      (m, id, desc) => {
        const priority = PRIORITIES[id] || 'HAUTE';
        const color = priority === 'HAUTE' ? 'vermegred!80' : 'orange!70';
        return `        ${id} & ${desc} & {\\cellcolor{${color}}\\textcolor{white}{\\textbf{${priority}}}} \\\\`;
      }
    );

    // Close the resizebox
    result = result.replace('\\end{tabular}', '\\end{tabular}%\n    }');

    return result;
  });
}

const files = [
  'chapitre3_release1.tex',
  'chapitre4_release2.tex',
  'chapitre5_release3.tex',
  'chapitre6_release4.tex',
];

for (const f of files) {
  const orig = fs.readFileSync(f, 'utf8');
  const fixed = fixTable(orig);
  if (fixed !== orig) {
    fs.writeFileSync(f, fixed, 'utf8');
    const count = (orig.match(/\\begin\{tabular\}\{\|c\|p\{10cm\}\|\}/g) || []).length;
    console.log(`✓ ${f}: fixed ${count} sprint table(s)`);
  } else {
    console.log(`- ${f}: no changes`);
  }
}
console.log('Done.');
