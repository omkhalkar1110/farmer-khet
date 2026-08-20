const fs = require('fs');
let code = fs.readFileSync('src/components/FeedbackSurvey.tsx', 'utf8');

const surveyEffect = `
  const [hoveredStar, setHoveredStar] = useState(0);

  useEffect(() => {
    if (isOpen) {
      setStep(0);
      setAnswers({});
      setHoveredStar(0);
    }
  }, [isOpen]);
`;

code = code.replace(/const \[hoveredStar, setHoveredStar\] = useState\(0\);/, surveyEffect);
fs.writeFileSync('src/components/FeedbackSurvey.tsx', code);
