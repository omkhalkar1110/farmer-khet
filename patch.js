const fs = require('fs');
let code = fs.readFileSync('src/components/Dashboard.tsx', 'utf8');

const importFeedbackSurvey = `import FeedbackSurvey from "./FeedbackSurvey";\n`;
code = code.replace(/export default function Dashboard/, importFeedbackSurvey + 'export default function Dashboard');

const surveyLogic = `
  const [isSurveyOpen, setIsSurveyOpen] = useState(false);

  useEffect(() => {
    if (localStorage.getItem("feedback_survey_completed") || localStorage.getItem("feedback_survey_dismissed")) return;
    let fallbackTimer;
    let lastScrollY = window.scrollY;
    let lastScrollTime = Date.now();

    const handleMouseLeave = (e) => {
      if (e.clientY <= 0) {
        setIsSurveyOpen(true);
      }
    };

    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      const currentTime = Date.now();
      const timeDiff = currentTime - lastScrollTime;
      
      if (timeDiff > 0 && lastScrollY - currentScrollY > 150 && timeDiff < 300) {
         if (!localStorage.getItem("feedback_survey_completed") && !localStorage.getItem("feedback_survey_dismissed")) {
            setIsSurveyOpen(true);
         }
      }
      
      lastScrollY = currentScrollY;
      lastScrollTime = currentTime;
    };

    if (!isSurveyOpen) {
      document.addEventListener("mouseleave", handleMouseLeave);
      window.addEventListener("scroll", handleScroll);
      
      fallbackTimer = setTimeout(() => {
         if (!localStorage.getItem("feedback_survey_completed") && !localStorage.getItem("feedback_survey_dismissed")) {
           setIsSurveyOpen(true);
         }
      }, 45000);
    }

    return () => {
      document.removeEventListener("mouseleave", handleMouseLeave);
      window.removeEventListener("scroll", handleScroll);
      clearTimeout(fallbackTimer);
    };
  }, [isSurveyOpen]);
`;

code = code.replace(/const \[isVoiceOpen, setIsVoiceOpen\] = useState\(false\);/, surveyLogic + '\n  const [isVoiceOpen, setIsVoiceOpen] = useState(false);');

fs.writeFileSync('src/components/Dashboard.tsx', code);
