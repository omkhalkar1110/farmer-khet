export interface CityDetails {
  weather: "Moderate" | "Hot" | "Mild" | "Humid" | "Extreme" | "Warm" | "Cold" | "Dry";
  soil: string;
  crops: string[];
  lat: number;
  lon: number;
}

export interface StateDetails {
  cities: Record<string, CityDetails>;
}

export const GEOGRAPHY_DATA: Record<string, StateDetails> = {
  "Maharashtra": {
    cities: {
      "Pune": { weather: "Moderate", soil: "Medium Black Soil", crops: ["Sugarcane", "Wheat", "Jowar", "Soybean", "Gram"], lat: 18.5204, lon: 73.8567 },
      "Nagpur": { weather: "Hot", soil: "Deep Black Cotton Soil", crops: ["Cotton", "Oranges", "Soybean", "Tur (Arhar)", "Gram"], lat: 21.1458, lon: 79.0882 },
      "Nashik": { weather: "Mild", soil: "Red & Sandy Loam Soil", crops: ["Grapes", "Onion", "Wheat", "Maize", "Tomatoes"], lat: 19.9975, lon: 73.7898 },
      "Kolhapur": { weather: "Humid", soil: "Alluvial Clayey Soil", crops: ["Sugarcane", "Paddy (Rice)", "Soybean", "Groundnut"], lat: 16.7050, lon: 74.2433 },
      "Aurangabad": { weather: "Warm", soil: "Shallow Black Soil", crops: ["Cotton", "Maize", "Bajra", "Jowar"], lat: 19.8762, lon: 75.3433 }
    }
  },
  "Punjab": {
    cities: {
      "Ludhiana": { weather: "Extreme", soil: "Silty Clay Alluvial Soil", crops: ["Wheat", "Rice", "Maize", "Mustard", "Potato"], lat: 30.9010, lon: 75.8573 },
      "Amritsar": { weather: "Extreme", soil: "Sandy Clay Alluvial Soil", crops: ["Wheat", "Rice", "Sugarcane", "Cotton", "Sunflower"], lat: 31.6340, lon: 74.8723 },
      "Jalandhar": { weather: "Moderate", soil: "Loamy Alluvial Soil", crops: ["Potato", "Wheat", "Rice", "Sunflower", "Maize"], lat: 31.3260, lon: 75.5762 },
      "Patiala": { weather: "Extreme", soil: "Heavy Clay Alluvial Soil", crops: ["Wheat", "Paddy (Rice)", "Sunflower", "Sugarcane"], lat: 30.3398, lon: 76.3869 }
    }
  },
  "Karnataka": {
    cities: {
      "Bengaluru": { weather: "Mild", soil: "Red Sandy & Clayey Loam", crops: ["Ragi (Finger Millet)", "Maize", "Pulses", "Vegetables", "Flowers"], lat: 12.9716, lon: 77.5946 },
      "Hubballi": { weather: "Warm", soil: "Medium to Deep Black Soil", crops: ["Cotton", "Groundnut", "Jowar", "Wheat", "Chilli"], lat: 15.3647, lon: 75.1240 },
      "Mysuru": { weather: "Moderate", soil: "Red Gravelly Clayey Soil", crops: ["Sugarcane", "Paddy (Rice)", "Tobacco", "Cotton", "Ragi"], lat: 12.2958, lon: 76.6394 },
      "Mangaluru": { weather: "Humid", soil: "Laterite & Alluvial Soil", crops: ["Paddy (Rice)", "Arecanut", "Cashew", "Coconut", "Pepper"], lat: 12.9141, lon: 74.8560 }
    }
  },
  "Gujarat": {
    cities: {
      "Ahmedabad": { weather: "Hot", soil: "Sandy Alluvial Soil", crops: ["Cotton", "Groundnut", "Wheat", "Castor", "Paddy"], lat: 23.0225, lon: 72.5714 },
      "Rajkot": { weather: "Hot", soil: "Black & Medium Clayey Soil", crops: ["Groundnut", "Cotton", "Sesame", "Cumin", "Wheat"], lat: 22.3039, lon: 70.8022 },
      "Surat": { weather: "Humid", soil: "Deep Alluvial & Black Soil", crops: ["Sugarcane", "Paddy (Rice)", "Banana", "Vegetables", "Sorghum"], lat: 21.1702, lon: 72.8311 },
      "Vadodara": { weather: "Moderate", soil: "Sandy Loam to Black Soil", crops: ["Cotton", "Pigeon Pea", "Banana", "Tobacco"], lat: 22.3072, lon: 73.1812 }
    }
  },
  "Uttar Pradesh": {
    cities: {
      "Lucknow": { weather: "Extreme", soil: "Deep Alluvial Loam Soil", crops: ["Wheat", "Rice", "Sugarcane", "Mango", "Mustard"], lat: 26.8467, lon: 80.9462 },
      "Kanpur": { weather: "Extreme", soil: "Sandy Clay Alluvial Soil", crops: ["Wheat", "Potato", "Mustard", "Barley", "Gram"], lat: 26.4499, lon: 80.3319 },
      "Varanasi": { weather: "Moderate", soil: "Alluvial Clay Soil", crops: ["Paddy (Rice)", "Wheat", "Peas", "Mustard", "Vegetables"], lat: 25.3176, lon: 82.9739 },
      "Agra": { weather: "Hot", soil: "Sandy Loam & Alluvial Soil", crops: ["Mustard", "Bajra (Pearl Millet)", "Wheat", "Potato"], lat: 27.1767, lon: 78.0081 }
    }
  },
  "Tamil Nadu": {
    cities: {
      "Chennai": { weather: "Humid", soil: "Sandy Coastal Alluvial Soil", crops: ["Paddy (Rice)", "Groundnut", "Sugarcane", "Ragi"], lat: 13.0827, lon: 80.2707 },
      "Coimbatore": { weather: "Mild", soil: "Red Loamy & Black Soil", crops: ["Cotton", "Maize", "Coconut", "Tea", "Turmeric"], lat: 11.0168, lon: 76.9558 },
      "Madurai": { weather: "Hot", soil: "Red Sandy Clayey Soil", crops: ["Paddy (Rice)", "Cotton", "Pulses", "Jasmine", "Millets"], lat: 9.9252, lon: 78.1198 }
    }
  },
  "West Bengal": {
    cities: {
      "Kolkata": { weather: "Humid", soil: "Deltaic Alluvial Clayey Soil", crops: ["Paddy (Rice)", "Jute", "Vegetables", "Mustard"], lat: 22.5726, lon: 88.3639 },
      "Darjeeling": { weather: "Cold", soil: "Mountain Forest Soil", crops: ["Tea", "Cardamom", "Orange", "Ginger", "Potato"], lat: 27.0410, lon: 88.2627 },
      "Bardhaman": { weather: "Moderate", soil: "Rich Silt Alluvial Soil", crops: ["Paddy (Rice)", "Potato", "Mustard", "Sesame"], lat: 23.2324, lon: 87.8630 }
    }
  },
  "Rajasthan": {
    cities: {
      "Jaipur": { weather: "Hot", soil: "Sandy and Desert Loam Soil", crops: ["Bajra (Pearl Millet)", "Mustard", "Barley", "Guar", "Wheat"], lat: 26.9124, lon: 75.7873 },
      "Jodhpur": { weather: "Dry", soil: "Sandy Desert Soil", crops: ["Bajra (Pearl Millet)", "Moth Beans", "Sesame", "Cluster Beans"], lat: 26.2389, lon: 73.0243 },
      "Kota": { weather: "Warm", soil: "Black Clayey Soil", crops: ["Soybean", "Wheat", "Mustard", "Coriander", "Garlic"], lat: 25.1825, lon: 75.8292 }
    }
  },
  "Andhra Pradesh": {
    cities: {
      "Vijayawada": { weather: "Hot", soil: "Coastal Alluvial Loam", crops: ["Paddy (Rice)", "Sugarcane", "Chillies", "Mango", "Cotton"], lat: 16.5062, lon: 80.6480 },
      "Visakhapatnam": { weather: "Humid", soil: "Red Sandy Clay", crops: ["Paddy (Rice)", "Millets", "Groundnut", "Cashew", "Coconut"], lat: 17.6868, lon: 83.1913 },
      "Kurnool": { weather: "Hot", soil: "Black Cotton Soil", crops: ["Cotton", "Groundnut", "Sunflower", "Jowar", "Pigeon Pea"], lat: 15.8281, lon: 78.0373 }
    }
  }
};
