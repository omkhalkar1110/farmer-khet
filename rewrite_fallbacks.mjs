import fs from 'fs';
let code = fs.readFileSync('server.ts', 'utf-8');

const oldFallbacks = `    const languageFallbacks: Record<string, any> = {
      "Hindi": {
        voiceText: "नमस्ते! कृषि मित्र सेवा में आपका स्वागत है। आपके फसल के लिए जैविक खाद का उपयोग करना और मिट्टी की नमी बनाए रखना सर्वोत्तम रहेगा।",
        englishTranslation: "Hello! Welcome to Farmer Friend services. Using organic fertilizer and keeping soil moisture stable is highly recommended.",
        quickTips: ["नमी की जांच करें", "जैविक खाद का उपयोग करें", "कीटों से सावधान रहें"]
      },
      "Marathi": {
        voiceText: "नमस्कार! पिकांची निरोगी वाढ होण्यासाठी वेळेवर पाणी देणे आणि सेंद्रिय खतांचा वापर करणे अत्यंत महत्त्वाचे आहे.",
        englishTranslation: "Hello! Giving timely water and using organic fertilizers is very important for healthy crop growth.",
        quickTips: ["मातीतील ओलावा तपासा", "सेंद्रिय खत वापरा", "किडींवर लक्ष ठेवा"]
      },
      "Telugu": {
        voiceText: "నమస్కారం! మీ పంటకు సేంద్రియ ఎరువులు వాడటం మరియు తేమను నిలుపుకోవడం చాలా మంచిది.",
        englishTranslation: "Hello! Using organic fertilizer and retaining moisture is very good for your crop.",
        quickTips: ["తేమను తనిఖీ చేయండి", "సేంద్రియ ఎరువులు వాడండి", "తెగుళ్ల పట్ల జాగ్రత్తగా ఉండండి"]
      }
    };`;

const newFallbacks = `    const languageFallbacks: Record<string, any> = {
      "Hindi": {
        voiceText: "नमस्ते! कृषि मित्र सेवा में आपका स्वागत है। आपके फसल के लिए जैविक खाद का उपयोग करना और मिट्टी की नमी बनाए रखना सर्वोत्तम रहेगा।",
        englishTranslation: "Hello! Welcome to Farmer Friend services. Using organic fertilizer and keeping soil moisture stable is highly recommended.",
        quickTips: ["नमी की जांच करें", "जैविक खाद का उपयोग करें", "कीटों से सावधान रहें"]
      },
      "Marathi": {
        voiceText: "नमस्कार! पिकांची निरोगी वाढ होण्यासाठी वेळेवर पाणी देणे आणि सेंद्रिय खतांचा वापर करणे अत्यंत महत्त्वाचे आहे.",
        englishTranslation: "Hello! Giving timely water and using organic fertilizers is very important for healthy crop growth.",
        quickTips: ["मातीतील ओलावा तपासा", "सेंद्रिय खत वापरा", "किडींवर लक्ष ठेवा"]
      },
      "Telugu": {
        voiceText: "నమస్కారం! మీ పంటకు సేంద్రియ ఎరువులు వాడటం మరియు తేమను నిలుపుకోవడం చాలా మంచిది.",
        englishTranslation: "Hello! Using organic fertilizer and retaining moisture is very good for your crop.",
        quickTips: ["తేమను తనిఖీ చేయండి", "సేంద్రియ ఎరువులు వాడండి", "తెగుళ్ల పట్ల జాగ్రత్తగా ఉండండి"]
      },
      "English": {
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
      }
    };`;

code = code.replace(oldFallbacks, newFallbacks);
fs.writeFileSync('server.ts', code);
