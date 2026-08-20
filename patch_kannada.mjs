import fs from 'fs';
let code = fs.readFileSync('server.ts', 'utf-8');

code = code.replace(
  `      "Gujarati": {
        voiceText: "નમસ્તે! ખેત-ગુરુ સેવામાં તમારું સ્વાગત છે. તમારા પાક માટે જૈવિક ખાતરનો ઉપયોગ અને જમીનનો ભેજ જાળવી રાખવો શ્રેષ્ઠ રહેશે.",
        englishTranslation: "Hello! Welcome to the Khet-Guru service. Using organic fertilizer and maintaining soil moisture will be best for your crops.",
        quickTips: ["ભેજ તપાસો", "જૈવિક ખાતરનો ઉપયોગ કરો", "જીવાતોનું ધ્યાન રાખો"]
      }`,
  `      "Gujarati": {
        voiceText: "નમસ્તે! ખેત-ગુરુ સેવામાં તમારું સ્વાગત છે. તમારા પાક માટે જૈવિક ખાતરનો ઉપયોગ અને જમીનનો ભેજ જાળવી રાખવો શ્રેષ્ઠ રહેશે.",
        englishTranslation: "Hello! Welcome to the Khet-Guru service. Using organic fertilizer and maintaining soil moisture will be best for your crops.",
        quickTips: ["ભેજ તપાસો", "જૈવિક ખાતરનો ઉપયોગ કરો", "જીવાતોનું ધ્યાન રાખો"]
      },
      "Kannada": {
        voiceText: "ನಮಸ್ಕಾರ! ಖೇತ್-ಗುರು ಸೇವೆಗೆ ಸ್ವಾಗತ. ಸಾವಯವ ಗೊಬ್ಬರವನ್ನು ಬಳಸುವುದು ಮತ್ತು ಮಣ್ಣಿನ ತೇವಾಂಶವನ್ನು ಕಾಪಾಡಿಕೊಳ್ಳುವುದು ನಿಮ್ಮ ಬೆಳೆಗಳಿಗೆ ಉತ್ತಮವಾಗಿರುತ್ತದೆ.",
        englishTranslation: "Hello! Welcome to the Khet-Guru service. Using organic fertilizer and maintaining soil moisture will be best for your crops.",
        quickTips: ["ತೇವಾಂಶ ಪರಿಶೀಲಿಸಿ", "ಸಾವಯವ ಗೊಬ್ಬರ ಬಳಸಿ", "ಕೀಟಗಳ ಬಗ್ಗೆ ಎಚ್ಚರವಿರಲಿ"]
      }`
);
fs.writeFileSync('server.ts', code);
