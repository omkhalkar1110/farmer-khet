import fs from 'fs';
let code = fs.readFileSync('src/components/Dashboard.tsx', 'utf-8');

code = code.replace(
  '      setOtpSent(true);\n      addNotification("OTP Sent", "Your secure login OTP code is 4321.", "info");',
  '      setOtpSent(true);\n      setOnboardingStep(1);\n      addNotification("OTP Sent", "Your secure login OTP code is 4321.", "info");'
);

code = code.replace(
  'onClick={() => setOtpSent(false)}',
  'onClick={() => { setOtpSent(false); setOnboardingStep(0); }}'
);

fs.writeFileSync('src/components/Dashboard.tsx', code);
