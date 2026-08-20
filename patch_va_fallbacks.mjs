import fs from 'fs';
let code = fs.readFileSync('server.ts', 'utf-8');

code = code.replace(
  '      "Marathi": {\n        voiceText: "नमस्कार! पिकांची निरोगी वाढ होण्यासाठी वेळेवर पाणी देणे आणि सेंद्रिय खतांचा वापर करणे अत्यंत महत्त्वाचे आहे.",',
  '      "Marathi": {\n        voiceText: "नमस्कार! पिकांची निरोगी वाढ होण्यासाठी वेळेवर पाणी देणे आणि सेंद्रिय खतांचा वापर करणे अत्यंत महत्त्वाचे आहे.",'
); // this was a dummy replace to test string matching.

code = code.replace(
  '      "English": {\n        voiceText: "Hello! Welcome to the Khet-Guru service. Using organic fertilizer and maintaining soil moisture will be best for your crops.",\n        englishTranslation: "Hello! Welcome to the Khet-Guru service. Using organic fertilizer and maintaining soil moisture will be best for your crops.",\n        quickTips: ["Check moisture", "Use organic fertilizer", "Watch out for pests"]\n      }',
  `      "English": {
        voiceText: "Hello! Welcome to the Khet-Guru service. Using organic fertilizer and maintaining soil moisture will be best for your crops.",
        englishTranslation: "Hello! Welcome to the Khet-Guru service. Using organic fertilizer and maintaining soil moisture will be best for your crops.",
        quickTips: ["Check moisture", "Use organic fertilizer", "Watch out for pests"]
      },
      "Punjabi": {
        voiceText: "ਸਤਿ ਸ਼੍ਰੀ ਅਕਾਲ! ਖੇਤ-ਗੁਰੂ ਸੇਵਾ ਵਿੱਚ ਤੁਹਾਡਾ ਸੁਆਗਤ ਹੈ। ਤੁਹਾਡੀਆਂ ਫਸਲਾਂ ਲਈ ਜੈਵਿਕ ਖਾਦ ਦੀ ਵਰਤੋਂ ਅਤੇ ਮਿੱਟੀ ਦੀ ਨਮੀ ਬਣਾਈ ਰੱਖਣਾ ਸਭ ਤੋਂ ਵਧੀਆ ਰਹੇਗਾ।",
        englishTranslation: "Hello! Welcome to the Khet-Guru service. Using organic fertilizer and maintaining soil moisture will be best for your crops.",
        quickTips: ["ਨਮੀ ਦੀ ਜਾਂਚ ਕਰੋ", "ਜੈਵਿਕ ਖਾਦ ਦੀ ਵਰਤੋਂ ਕਰੋ", "ਕੀੜਿਆਂ ਤੋਂ ਸਾਵਧਾਨ ਰਹੋ"]
      },
      "Gujarati": {
        voiceText: "નમસ્તે! ખેત-ગુરુ સેવામાં તમારું સ્વાગત છે. તમારા પાક માટે જૈવિક ખાતરનો ઉપયોગ અને જમીનનો ભેજ જાળવી રાખવો શ્રેષ્ઠ રહેશે.",
        englishTranslation: "Hello! Welcome to the Khet-Guru service. Using organic fertilizer and maintaining soil moisture will be best for your crops.",
        quickTips: ["ભેજ તપાસો", "જૈવિક ખાતરનો ઉપયોગ કરો", "જીવાતોનું ધ્યાન રાખો"]
      }`
);

fs.writeFileSync('server.ts', code);
