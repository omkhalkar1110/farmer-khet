const fs = require('fs');
let code = fs.readFileSync('src/components/Dashboard.tsx', 'utf-8');

// Insert state variables
code = code.replace(
  'const [isOfflineMode, setIsOfflineMode] = useState(false);',
  `const [isOfflineMode, setIsOfflineMode] = useState(false);

  // User Profile Data
  const [userLang, setUserLang] = useState("Hindi");
  const [userState, setUserState] = useState("Maharashtra");
  const [userCity, setUserCity] = useState("Pune");
  const [userCrop, setUserCrop] = useState("Wheat");
  const [onboardingStep, setOnboardingStep] = useState(0); // 0 = Phone, 1 = OTP, 2 = Profile
`
);

// Modify handleVerifyOtp
code = code.replace(
  `setTimeout(() => {
      setAuthLoading(false);
      setIsLoggedIn(true);
      
      addNotification(
        "Identity Verified",
        "Biometric authentication complete. Terminal online.",
        "info"
      );
    }, 1200);`,
  `setTimeout(() => {
      setAuthLoading(false);
      setOnboardingStep(2); // Go to profile step instead of immediate login
    }, 1200);`
);

fs.writeFileSync('src/components/Dashboard.tsx', code);
