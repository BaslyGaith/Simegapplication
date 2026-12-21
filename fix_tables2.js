const fs = require('fs');

// Priorities for each task ID
const PRIORITIES = {
  T01:'HAUTE', T02:'HAUTE', T03:'MOYENNE',
  T04:'HAUTE', T05:'HAUTE', T06:'HAUTE', T07:'MOYENNE',
  T08:'HAUTE', T09:'HAUTE', T10:'MOYENNE',
  T11:'HAUTE', T12:'HAUTE', T13:'HAUTE', T14:'MOYENNE',
  T15:'HAUTE', T16:'HAUTE', T17:'HAUTE', T18:'MOYENNE',
  T19:'HAUTE', T20:'HAUTE', T21:'HAUTE', T22:'MOYENNE',
  T23:'HAUTE', T24:'HAUTE', T25:'HAUTE', T26:'MOYENNE',
  T27:'HAUTE', T28:'HAUTE', T29:'HAUTE', T30:'MOYENNE',
  T31:'HAUTE', T32:'HAUTE', T33:'MOYENNE',
  T34:'HAUTE', T35:'HAUTE', T36:'HAUTE', T37:'MOYENNE',
  T38:'HAUTE', T39:'HAUTE', T40:'HAUTE', T41:'MOYENNE',
  T42:'HAUTE', T43:'HAUTE', T44:'HAUTE', T45:'MOYENNE',
};

const files = [
  'chapitre3_release1.tex',
  'chapitre4_release2.tex',
  'chapitre5_release3.tex',
  'chapitre6_release4.tex',
];

for (const f of files) {
  let content = fs.readFileSync(f, 'utf8');
  let changed = false;

  // ── Fix 1: Remove rowcolors before sprint tables (only 2/3-col sprint tables) ──
  // Remove \rowcolors{2}{white}{vermegtablegray} that is followed shortly by a sprint table
  // We'll do a global replacement in the entire file for all occurrences
  // But keep rowcolors for global backlog tables (which use resizebox already)

  // ── Fix 2: Replace the entire sprint table block ──
  // Match: \renewcommand{\arraystretch}{1.5}\n    \rowcolors{2}{...}\n    \resizebox...\n    \begin{tabular}{|c|p{8cm}|c|}...\end{tabular}%\n    }
  // Replace with clean version without rowcolors, without cellcolor, without resizebox wrapping

  // Pattern to match sprint tables (the ones we previously converted to 3-col)
  const sprintTableRegex = /(\s*\\renewcommand\{\\arraystretch\}\{1\.5\})\s*\\rowcolors\{2\}\{white\}\{vermegtablegray\}\s*\\resizebox\{\\textwidth\}\{!\}\{%\s*(\\begin\{tabular\}\{\|c\|p\{8cm\}\|c\|\}[\s\S]*?\\end\{tabular\}%\s*\})/g;

  content = content.replace(sprintTableRegex, (match, arraystretch, tableBody) => {
    changed = true;

    // Clean up the table body:
    // 1. Remove \cellcolor{...}\textcolor{white}{\textbf{HAUTE/MOYENNE}} → just HAUTE/MOYENNE
    let cleanTable = tableBody.replace(
      /\{\\cellcolor\{[^}]+\}\\textcolor\{white\}\{\\textbf\{(HAUTE|MOYENNE|BASSE)\}\}\}/g,
      '$1'
    );

    // 2. Fix any remaining cellcolor patterns
    cleanTable = cleanTable.replace(
      /\{\\cellcolor\{[^}]+\}\\textcolor\{white\}\{\\textbf\{([^}]+)\}\}\}/g,
      '$1'
    );

    // Return without rowcolors and without resizebox, but with \resizebox for width
    return `${arraystretch}\n    \\resizebox{\\textwidth}{!}{%\n    ${cleanTable}\n    }`;
  });

  // ── Fix 3: Also fix tables that still have rowcolors but ARE sprint tables ──
  // Match \rowcolors followed by tabular with |c|p{8cm}|c|
  const remainingRowcolors = /\\rowcolors\{2\}\{white\}\{vermegtablegray\}\s*(\\resizebox\{\\textwidth\}\{!\}\{%\s*\\begin\{tabular\}\{\|c\|p\{8cm\}\|c\|\})/g;
  content = content.replace(remainingRowcolors, '$1');

  // ── Fix 4: Remove all \cellcolor in sprint table rows ──
  content = content.replace(
    /\{\\cellcolor\{(?:vermegred|orange)[^}]*\}\\textcolor\{white\}\{\\textbf\{(HAUTE|MOYENNE|BASSE)\}\}\}/g,
    '$1'
  );

  if (changed) {
    fs.writeFileSync(f, content, 'utf8');
    console.log(`✓ Fixed: ${f}`);
  } else {
    // Even if main regex didn't match, still apply fix 4
    fs.writeFileSync(f, content, 'utf8');
    console.log(`~ Cleaned cellcolors: ${f}`);
  }
}
console.log('Done.');
