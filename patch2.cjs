const fs = require('fs');
let code = fs.readFileSync('src/components/FeedbackSurvey.tsx', 'utf8');

code = code.replace(/const \[answers, setAnswers\] = useState<Record<string, any>>\(\{_?\};\)/, 
`const [answers, setAnswers] = useState<Record<string, any>>({});

  useEffect(() => {
    if (isOpen) {
      setStep(0);
      setAnswers({});
      setHoveredStar(0);
    }
  }, [isOpen]);`
);

fs.writeFileSync('src/components/FeedbackSurvey.tsx', code);
