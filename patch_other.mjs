import fs from 'fs';
let code = fs.readFileSync('src/components/CropDoctor.tsx', 'utf-8');

code = code.replace(
  'export default function CropDoctor({ isOfflineMode, addNotification }: CropDoctorProps) {',
  'export default function CropDoctor({ isOfflineMode, addNotification, userLang, userCrop }: CropDoctorProps & { userLang?: string, userCrop?: string }) {'
);
fs.writeFileSync('src/components/CropDoctor.tsx', code);

code = fs.readFileSync('src/components/IrrigationPredictor.tsx', 'utf-8');
code = code.replace(
  'export default function IrrigationPredictor({ isOfflineMode }: IrrigationPredictorProps) {',
  'export default function IrrigationPredictor({ isOfflineMode, userCity, userCrop }: IrrigationPredictorProps & { userCity?: string, userCrop?: string }) {'
);
fs.writeFileSync('src/components/IrrigationPredictor.tsx', code);

