import fs from 'fs';
let code = fs.readFileSync('src/components/VoiceAssistant.tsx', 'utf-8');

code = code.replace(
  'export default function VoiceAssistant({ isOfflineMode, addNotification }: VoiceAssistantProps) {',
  'export default function VoiceAssistant({ isOfflineMode, addNotification, userLang = "Hindi" }: VoiceAssistantProps & { userLang?: string }) {'
);

code = code.replace(
  'const [selectedLang, setSelectedLang] = useState<string>("Hindi");',
  'const [selectedLang, setSelectedLang] = useState<string>(userLang);'
);

code = code.replace(
  'useEffect(() => {',
  'useEffect(() => { setSelectedLang(userLang); }, [userLang]);\n  useEffect(() => {'
);

fs.writeFileSync('src/components/VoiceAssistant.tsx', code);
