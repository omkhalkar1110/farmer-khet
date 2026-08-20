import fs from 'fs';
let code = fs.readFileSync('server.ts', 'utf-8');

code = code.replace(
  'const { imageBase64, cropType } = req.body;',
  'const { imageBase64, cropType, language } = req.body;'
);

code = code.replace(
  'Format the output strictly as a JSON object matching this structure:',
  'Translate the diseaseName, description, treatment, and organicAlternatives into ${language || "English"}.\nFormat the output strictly as a JSON object matching this structure:'
);

fs.writeFileSync('server.ts', code);
