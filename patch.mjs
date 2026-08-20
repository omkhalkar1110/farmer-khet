import fs from 'fs';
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
  `      setAuthLoading(false);\n      setIsLoggedIn(true);\n      addNotification("Welcome!", "You are securely logged into your central farming hub.", "info");\n    }, 600);`,
  `      setAuthLoading(false);\n      setOnboardingStep(2);\n    }, 600);`
);

// Modify handleSendOtp
code = code.replace(
  `      setAuthLoading(false);\n      setOtpSent(true);\n    }, 800);`,
  `      setAuthLoading(false);\n      setOtpSent(true);\n      setOnboardingStep(1);\n    }, 800);`
);

fs.writeFileSync('src/components/Dashboard.tsx', code);
