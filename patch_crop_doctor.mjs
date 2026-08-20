import fs from 'fs';
let code = fs.readFileSync('src/components/CropDoctor.tsx', 'utf-8');

code = code.replace(
  'const [selectedCropType, setSelectedCropType] = useState<string>("Tomato");',
  'const [selectedCropType, setSelectedCropType] = useState<string>(userCrop || "Tomato");'
);

code = code.replace(
  'export default function CropDoctor({ isOfflineMode, addNotification, userLang, userCrop }: CropDoctorProps & { userLang?: string, userCrop?: string }) {',
  'import { useEffect } from "react";\nexport default function CropDoctor({ isOfflineMode, addNotification, userLang, userCrop }: CropDoctorProps & { userLang?: string, userCrop?: string }) {'
);

code = code.replace(
  'const fileInputRef = useRef<HTMLInputElement>(null);',
  'const fileInputRef = useRef<HTMLInputElement>(null);\n  useEffect(() => { if (userCrop) setSelectedCropType(userCrop); }, [userCrop]);'
);

// We should also pass language to the backend for CropDoctor if it uses the API.
// Wait, CropDoctor uses Gemini vision API to analyze. Let's see if we added language to it.

fs.writeFileSync('src/components/CropDoctor.tsx', code);
