const fs = require('fs');
const path = require('path');

function processFile(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');
  
  // Replace patterns (only inside className attributes, but we can do a naive replace if careful)
  // To be safe, we'll replace common strings directly. We'll use word boundaries or space boundaries.
  
  const replacements = {
    'bg-white': 'bg-white dark:bg-slate-900',
    'bg-slate-50': 'bg-slate-50 dark:bg-slate-800',
    'bg-slate-100': 'bg-slate-100 dark:bg-slate-800',
    'text-slate-800': 'text-slate-800 dark:text-slate-100',
    'text-slate-700': 'text-slate-700 dark:text-slate-200',
    'text-slate-600': 'text-slate-600 dark:text-slate-300',
    'text-slate-500': 'text-slate-500 dark:text-slate-400',
    'border-slate-100': 'border-slate-100 dark:border-slate-800',
    'border-slate-200': 'border-slate-200 dark:border-slate-700',
    'border-slate-200/80': 'border-slate-200/80 dark:border-slate-700/80',
    'bg-white/90': 'bg-white/90 dark:bg-slate-900/90'
  };

  for (const [key, val] of Object.entries(replacements)) {
    // Only replace if it doesn't already have dark mode
    const regex = new RegExp(`\\b${key.replace(/\//g, '\\\\/')}\\b(?! dark:)`, 'g');
    content = content.replace(regex, val);
  }

  fs.writeFileSync(filePath, content);
}

function walkDir(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      walkDir(fullPath);
    } else if (fullPath.endsWith('.tsx')) {
      processFile(fullPath);
    }
  }
}

walkDir('./src');
