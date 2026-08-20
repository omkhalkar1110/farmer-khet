/**
 * Shared agricultural data structures and state definitions
 */

export interface WeatherData {
  temperature: number;
  humidity: number;
  rainForecast: string;
  windSpeed: number;
  soilMoisture: number;
}

export interface AdvisoryReport {
  sowingAdvisory: string;
  irrigationAdvisory: string;
  fertilizerAdvisory: string;
  riskWarning: string;
  optimalWindow: string;
  isFallback?: boolean;
}

export interface DiagnosticResult {
  detectedCrop: string;
  diseaseName: string;
  severity: "Low" | "Medium" | "High" | "Critical";
  confidence: number;
  description: string;
  treatment: string[];
  organicAlternatives: string[];
  isFallback?: boolean;
}

export interface CropPriceForecast {
  crop: string;
  currentPrice: string;
  projectedTrend: "Upward" | "Downward" | "Stable";
  forecast: Array<{ quarter: string; price: number; demand: string }>;
  marketDrivers: string[];
  isFallback?: boolean;
}

export interface CropRotationPlan {
  currentCrop: string;
  rotationList: Array<{
    season: string;
    crop: string;
    purpose: string;
    expectedYieldGain: string;
  }>;
  soilBenefits: string;
  isFallback?: boolean;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  severity: "info" | "warning" | "alert";
  read: boolean;
}
