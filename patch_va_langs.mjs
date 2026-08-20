import fs from 'fs';
let code = fs.readFileSync('src/components/VoiceAssistant.tsx', 'utf-8');
code = code.replace(
  '  const languages = [\n    { code: "Hindi", name: "हिन्दी (Hindi)" },\n    { code: "Marathi", name: "मराठी (Marathi)" },\n    { code: "Telugu", name: "తెలుగు (Telugu)" },\n    { code: "Tamil", name: "தமிழ் (Tamil)" },\n    { code: "Kannada", name: "ಕನ್ನಡ (Kannada)" },\n    { code: "Punjabi", name: "ਪੰਜਾਬੀ (Punjabi)" }\n  ];',
  '  const languages = [\n    { code: "Hindi", name: "हिंदी (Hindi)" },\n    { code: "English", name: "English" },\n    { code: "Marathi", name: "मराठी (Marathi)" },\n    { code: "Punjabi", name: "ਪੰਜਾਬੀ (Punjabi)" },\n    { code: "Gujarati", name: "ગુજરાતી (Gujarati)" },\n    { code: "Kannada", name: "ಕನ್ನಡ (Kannada)" }\n  ];'
);
fs.writeFileSync('src/components/VoiceAssistant.tsx', code);
