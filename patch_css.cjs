const fs = require('fs');
let css = fs.readFileSync('src/index.css', 'utf8');
if (!css.includes('@custom-variant dark')) {
  css = css.replace(/@import "tailwindcss";/, '@import "tailwindcss";\n@custom-variant dark (&:where(.dark, .dark *));');
}
if (!css.includes('.dark body')) {
  css += '\n\n.dark body {\n  background-color: #0f172a;\n  color: #f8fafc;\n}';
}
fs.writeFileSync('src/index.css', css);
