import { error, json } from '@sveltejs/kit';
import { getPositionFromIP, getWeather } from '$lib/server/weather.js';
import type { RequestHandler } from './$types.js';

/** Weather for the given coordinates, or for the visitor's approximate position if there are none */
export const GET: RequestHandler = async ({ url, getClientAddress }) => {
  const lat = parseFloat(url.searchParams.get('lat') ?? '');
  const lon = parseFloat(url.searchParams.get('lon') ?? '');

  try {
    const hasPosition = !isNaN(lat) && !isNaN(lon);
    return json(await getWeather(hasPosition ? { lat, lon } : await getPositionFromIP(getClientAddress)));
  } catch (cause) {
    console.error('[Weather] Request failed:', cause);
    error(502, 'Weather is unavailable');
  }
};
