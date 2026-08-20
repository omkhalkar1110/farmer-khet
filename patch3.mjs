import fs from 'fs';
let code = fs.readFileSync('src/components/Dashboard.tsx', 'utf-8');

// Replace VoiceAssistant props
code = code.replace(
  '<VoiceAssistant\n                      isOfflineMode={isOfflineMode}\n                      addNotification={addNotification}\n                    />',
  '<VoiceAssistant\n                      isOfflineMode={isOfflineMode}\n                      addNotification={addNotification}\n                      userLang={userLang}\n                    />'
);

// Replace WeatherAdvisory props
code = code.replace(
  '<WeatherAdvisory\n                        isOfflineMode={isOfflineMode}\n                        addNotification={addNotification}\n                      />',
  '<WeatherAdvisory\n                        isOfflineMode={isOfflineMode}\n                        addNotification={addNotification}\n                        userState={userState}\n                        userCity={userCity}\n                        userCrop={userCrop}\n                      />'
);

// Replace CropDoctor props
code = code.replace(
  '<CropDoctor\n                        isOfflineMode={isOfflineMode}\n                        addNotification={addNotification}\n                      />',
  '<CropDoctor\n                        isOfflineMode={isOfflineMode}\n                        addNotification={addNotification}\n                        userCrop={userCrop}\n                        userLang={userLang}\n                      />'
);

// Replace IrrigationPredictor props
code = code.replace(
  '<IrrigationPredictor\n                        isOfflineMode={isOfflineMode}\n                      />',
  '<IrrigationPredictor\n                        isOfflineMode={isOfflineMode}\n                        userCity={userCity}\n                        userCrop={userCrop}\n                      />'
);

fs.writeFileSync('src/components/Dashboard.tsx', code);
