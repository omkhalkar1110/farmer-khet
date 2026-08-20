import fs from 'fs';
let code = fs.readFileSync('src/components/WeatherAdvisory.tsx', 'utf-8');

code = code.replace(
  'export default function WeatherAdvisory({ isOfflineMode, addNotification }: WeatherAdvisoryProps) {',
  'export default function WeatherAdvisory({ isOfflineMode, addNotification, userState = "Maharashtra", userCity = "Pune", userCrop = "Wheat" }: WeatherAdvisoryProps & { userState?: string, userCity?: string, userCrop?: string }) {'
);

code = code.replace(
  'const [region, setRegion] = useState<string>("Maharashtra");',
  'const [region, setRegion] = useState<string>(userState);'
);

code = code.replace(
  'const [crop, setCrop] = useState<string>("Rice");',
  'const [crop, setCrop] = useState<string>(userCrop);'
);

code = code.replace(
  'const activeWeather = REGION_PRESETS[region];',
  `import { GEOGRAPHY_DATA } from "../data/geography";
  const activeWeather = {
    name: \`\${userCity}, \${userState}\`,
    temp: GEOGRAPHY_DATA[userState as keyof typeof GEOGRAPHY_DATA]?.cities[userCity]?.weather === "Hot" ? 38 : GEOGRAPHY_DATA[userState as keyof typeof GEOGRAPHY_DATA]?.cities[userCity]?.weather === "Extreme" ? 42 : GEOGRAPHY_DATA[userState as keyof typeof GEOGRAPHY_DATA]?.cities[userCity]?.weather === "Warm" ? 34 : 29,
    humidity: GEOGRAPHY_DATA[userState as keyof typeof GEOGRAPHY_DATA]?.cities[userCity]?.weather === "Humid" ? 88 : 55,
    wind: 12,
    rain: GEOGRAPHY_DATA[userState as keyof typeof GEOGRAPHY_DATA]?.cities[userCity]?.weather === "Moderate" ? "Light Showers" : "Sunny / Dry",
    soil: GEOGRAPHY_DATA[userState as keyof typeof GEOGRAPHY_DATA]?.cities[userCity]?.soil || "Standard soil"
  };
  
  useEffect(() => { setRegion(userState); setCrop(userCrop); }, [userState, userCrop]);
`
);

// We also need to fix the dropdown for Region.
code = code.replace(
  `            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-sm text-slate-800 flex items-center gap-1.5"><MapPin className="w-4 h-4 text-emerald-500" /> Ground Conditions</h3>
              <select 
                value={region} 
                onChange={(e) => setRegion(e.target.value)}
                className="bg-slate-100 border-none text-xs font-bold rounded-lg py-1.5 px-3 focus:ring-2 focus:ring-emerald-500"
              >
                {Object.keys(REGION_PRESETS).map(r => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>`,
  `            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-sm text-slate-800 flex items-center gap-1.5"><MapPin className="w-4 h-4 text-emerald-500" /> {userCity}, {userState}</h3>
            </div>`
);

code = code.replace(
  `import { CloudRain, Sun, Compass, Wind, Sparkles, AlertTriangle, Calendar, Droplet, Sprout, ShieldAlert, Thermometer, MapPin } from "lucide-react";`,
  `import { CloudRain, Sun, Compass, Wind, Sparkles, AlertTriangle, Calendar, Droplet, Sprout, ShieldAlert, Thermometer, MapPin } from "lucide-react";\nimport { GEOGRAPHY_DATA } from "../data/geography";`
);

// Remove the import from inside component definition if added by mistake above
code = code.replace(/import { GEOGRAPHY_DATA } from "..\/data\/geography";\s*const activeWeather/g, "const activeWeather");

fs.writeFileSync('src/components/WeatherAdvisory.tsx', code);
