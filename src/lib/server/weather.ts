import { OPENWEATHER_API_KEY } from '$env/static/private';
import type { Weather } from '$lib/types/index.js';

export interface Position {
  lat: number;
  lon: number;
}

interface OpenWeatherResponse {
  name: string;
  sys: { country: string; sunrise: number; sunset: number };
  main: { temp: number };
  weather: { id: number }[];
  clouds?: { all: number };
}

const STOCKHOLM: Position = { lat: 59.3293, lon: 18.0686 };
const ONE_HOUR = 60 * 60;

/** Approximate position of the visitor, or Stockholm if it is unknown */
export async function getPositionFromIP(getClientAddress: () => string): Promise<Position> {
  try {
    // Free tier, no API key needed
    const response = await fetch(`https://ipapi.co/${getClientAddress()}/json/`);
    const { latitude, longitude } = await response.json();
    if (typeof latitude === 'number' && typeof longitude === 'number') {
      return { lat: latitude, lon: longitude };
    }
    console.error('[Weather] No position for IP address, status', response.status);
  } catch (error) {
    console.error('[Weather] IP lookup failed:', error);
  }
  return STOCKHOLM;
}

export async function getWeather({ lat, lon }: Position): Promise<Weather> {
  const response = await fetch(
    `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${OPENWEATHER_API_KEY}&units=metric`
  );
  if (!response.ok) {
    throw new Error(`OpenWeatherMap responded with status ${response.status}`);
  }

  const data: OpenWeatherResponse = await response.json();
  return {
    location: `${data.name}, ${data.sys.country}`,
    temperature: Math.round(data.main.temp),
    ...describe(data)
  };
}

/** Finds something nice to say, see https://openweathermap.org/weather-conditions for the codes */
function describe({ weather, main, sys, clouds }: OpenWeatherResponse): Pick<Weather, 'icon' | 'description'> {
  const code = weather[0].id;
  const degrees = `${Math.round(main.temp)}°`;
  const now = Date.now() / 1000;
  const isDaytime = now > sys.sunrise && now < sys.sunset;
  const isDawn = now <= sys.sunrise && sys.sunrise - now < ONE_HOUR;

  switch (Math.floor(code / 100)) {
    case 2:
      return { icon: '⛈️', description: "Lightning and thunder nearby—nature's light show" };
    case 3:
      return { icon: '🌦️', description: 'Light drizzle—perfect for a peaceful walk with an umbrella' };
    case 5:
      if (main.temp < 0) return { icon: '🌨️', description: 'Rain turning to snow—winter wonder outside your window' };
      if (main.temp < 10) return { icon: '🌧️', description: 'Cool rain—great day for tea and a good book' };
      return { icon: '🌧️', description: 'Warm rain—perfect for listening to the patter on the roof' };
    case 6:
      return { icon: '❄️', description: 'Snowfall — everything is hushed and beautiful' };
    case 7:
      if (isDaytime) return { icon: '🌫️', description: 'Misty air—like walking through clouds' };
      return { icon: '🌫️', description: 'Fog rolling in—mysteriously atmospheric' };
    case 8:
      return code === 800 ? describeClearSky() : describeClouds();
    default:
      return { icon: '🌤️', description: "It's... weather! Probably a great day" };
  }

  function describeClearSky() {
    if (isDaytime && main.temp > 20)
      return { icon: '☀️', description: `Clear skies and ${degrees}—ideal for being outside` };
    if (isDaytime) return { icon: '☀️', description: `Bright and clear—${degrees} for an energizing day` };
    if (isDawn) return { icon: '🌅', description: 'Clear skies just before sunrise—you could catch the dawn' };
    if (main.temp < 5) return { icon: '✨', description: 'Crystal clear night—perfect for stargazing (bundle up!)' };
    return { icon: '✨', description: 'Clear night skies—perfect for stargazing' };
  }

  function describeClouds() {
    if (!isDaytime) return { icon: '☁️', description: 'Cloudy night—cozy indoor weather' };
    if ((clouds?.all ?? 0) > 70)
      return { icon: '☁️', description: 'Overcast but pleasant—comfortable weather for wandering' };
    return { icon: '⛅', description: 'Partly cloudy—nice balance of sun and shade' };
  }
}
