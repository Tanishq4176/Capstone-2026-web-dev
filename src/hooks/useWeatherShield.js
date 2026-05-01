import { useState, useEffect, useCallback, useRef } from 'react';
import { analyzeWeather } from '../utils/weatherLogic';

/**
 * Default fallback: Gurgaon coordinates
 */
const DEFAULT_LOCATION = {
  lat: 28.4595,
  lon: 77.0266,
  name: 'Gurgaon (Default)',
};

/**
 * Open-Meteo Forecast API — free, no API key required.
 * Docs: https://open-meteo.com/en/docs
 */
const OPEN_METEO_BASE = 'https://api.open-meteo.com/v1/forecast';

/**
 * Reverse geocode coordinates to a human-readable place name
 * using the free Nominatim API (OpenStreetMap).
 */
async function reverseGeocode(lat, lon) {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json&zoom=14`,
      { headers: { 'Accept-Language': 'en' } }
    );
    if (!res.ok) return null;
    const data = await res.json();
    const addr = data.address || {};
    // Build a short, readable name
    const parts = [
      addr.suburb || addr.neighbourhood || addr.village || '',
      addr.city || addr.town || addr.county || addr.state_district || '',
    ].filter(Boolean);
    return parts.length > 0 ? parts.join(', ') : data.display_name?.split(',').slice(0, 2).join(',') || null;
  } catch {
    return null;
  }
}

/**
 * Get the user's current position via the Browser Geolocation API.
 * Returns a promise that resolves to { lat, lon } or rejects with an error.
 */
function getCurrentPosition() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation is not supported by this browser.'));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          lat: position.coords.latitude,
          lon: position.coords.longitude,
        });
      },
      (err) => {
        const messages = {
          1: 'Location permission denied. Using default location (Gurgaon).',
          2: 'Position unavailable. Using default location (Gurgaon).',
          3: 'Location request timed out. Using default location (Gurgaon).',
        };
        reject(new Error(messages[err.code] || 'Unknown geolocation error.'));
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000, // cache for 5 minutes
      }
    );
  });
}

/**
 * Map WMO weather code to human-readable description + icon
 */
const WMO_CODE_MAP = {
  0:  { main: 'Clear',        description: 'clear sky',              icon: '01d' },
  1:  { main: 'Clear',        description: 'mainly clear',           icon: '01d' },
  2:  { main: 'Clouds',       description: 'partly cloudy',          icon: '02d' },
  3:  { main: 'Clouds',       description: 'overcast',               icon: '04d' },
  45: { main: 'Fog',          description: 'fog',                    icon: '50d' },
  48: { main: 'Fog',          description: 'depositing rime fog',    icon: '50d' },
  51: { main: 'Drizzle',      description: 'light drizzle',          icon: '09d' },
  53: { main: 'Drizzle',      description: 'moderate drizzle',       icon: '09d' },
  55: { main: 'Drizzle',      description: 'dense drizzle',          icon: '09d' },
  61: { main: 'Rain',         description: 'slight rain',            icon: '10d' },
  63: { main: 'Rain',         description: 'moderate rain',          icon: '10d' },
  65: { main: 'Rain',         description: 'heavy rain',             icon: '10d' },
  71: { main: 'Snow',         description: 'slight snow',            icon: '13d' },
  73: { main: 'Snow',         description: 'moderate snow',          icon: '13d' },
  75: { main: 'Snow',         description: 'heavy snow',             icon: '13d' },
  80: { main: 'Rain',         description: 'rain showers',           icon: '09d' },
  81: { main: 'Rain',         description: 'moderate rain showers',  icon: '09d' },
  82: { main: 'Rain',         description: 'violent rain showers',   icon: '09d' },
  85: { main: 'Snow',         description: 'snow showers',           icon: '13d' },
  86: { main: 'Snow',         description: 'heavy snow showers',     icon: '13d' },
  95: { main: 'Thunderstorm', description: 'thunderstorm',           icon: '11d' },
  96: { main: 'Thunderstorm', description: 'thunderstorm with hail', icon: '11d' },
  99: { main: 'Thunderstorm', description: 'severe thunderstorm',    icon: '11d' },
};

function wmoCodeToWeather(code) {
  return WMO_CODE_MAP[code] || { main: 'Unknown', description: 'unknown', icon: '01d' };
}

/**
 * Custom hook to fetch real-time weather data from Open-Meteo
 * using the Browser Geolocation API for dynamic coordinates.
 *
 * @param {object} [overrideData] - Optional mock data to override API call (for testing)
 * @returns {{ weatherData, analysis, loading, error, lastUpdated, refetch, locating, locationError }}
 */
export function useWeatherShield(overrideData = null) {
  const [location, setLocation] = useState(null);
  const [weatherData, setWeatherData] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);
  const [locating, setLocating] = useState(true);
  const [error, setError] = useState(null);
  const [locationError, setLocationError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);
  const intervalRef = useRef(null);

  /**
   * Transform Open-Meteo response into our normalized shape
   */
  const normalizeOpenMeteo = useCallback((data, loc) => {
    const current = data.current || {};
    const hourly = data.hourly || {};
    const daily = data.daily || {};

    const weatherInfo = wmoCodeToWeather(current.weather_code ?? 0);

    // Open-Meteo wind_speed_10m is in km/h — convert to m/s for our logic engine
    const windSpeedKmh = current.wind_speed_10m ?? 0;
    const windSpeedMs = windSpeedKmh / 3.6;

    const currentPrecipProb = (hourly.precipitation_probability?.[0] ?? 0) / 100;

    const sunriseStr = daily.sunrise?.[0];
    const sunsetStr = daily.sunset?.[0];

    // Build hourly forecast (next 12 hours)
    const hourlyForecast = [];
    const hourlyLen = Math.min(12, hourly.time?.length || 0);
    for (let i = 0; i < hourlyLen; i++) {
      const hWeather = wmoCodeToWeather(hourly.weather_code?.[i] ?? 0);
      const hWindKmh = hourly.wind_speed_10m?.[i] ?? 0;
      hourlyForecast.push({
        time: new Date(hourly.time[i]),
        temp: hourly.temperature_2m?.[i] ?? 0,
        humidity: hourly.relative_humidity_2m?.[i] ?? 0,
        windSpeed: hWindKmh / 3.6,
        pop: (hourly.precipitation_probability?.[i] ?? 0) / 100,
        icon: hWeather.icon,
        description: hWeather.description,
      });
    }

    // Build daily forecast (next 7 days)
    const dailyForecast = [];
    const dailyLen = Math.min(7, daily.time?.length || 0);
    for (let i = 0; i < dailyLen; i++) {
      const dWeather = wmoCodeToWeather(daily.weather_code?.[i] ?? 0);
      const dWindKmh = daily.wind_speed_10m_max?.[i] ?? 0;
      dailyForecast.push({
        date: new Date(daily.time[i]),
        tempMin: daily.temperature_2m_min?.[i] ?? 0,
        tempMax: daily.temperature_2m_max?.[i] ?? 0,
        humidity: 0,
        windSpeed: dWindKmh / 3.6,
        pop: (daily.precipitation_probability_max?.[i] ?? 0) / 100,
        icon: dWeather.icon,
        summary: dWeather.description,
      });
    }

    return {
      location: loc,
      temperature: current.temperature_2m ?? 0,
      feelsLike: current.apparent_temperature ?? current.temperature_2m ?? 0,
      humidity: current.relative_humidity_2m ?? 0,
      pressure: current.pressure_msl ?? 0,
      windSpeed: windSpeedMs,
      windDeg: current.wind_direction_10m ?? 0,
      windGust: (current.wind_gusts_10m ?? 0) / 3.6,
      clouds: current.cloud_cover ?? 0,
      uvi: daily.uv_index_max?.[0] ?? 0,
      visibility: 10000,
      weatherMain: weatherInfo.main,
      weatherDescription: weatherInfo.description,
      weatherIcon: weatherInfo.icon,
      sunrise: sunriseStr ? new Date(sunriseStr) : null,
      sunset: sunsetStr ? new Date(sunsetStr) : null,
      precipProbability: currentPrecipProb,
      hourlyForecast,
      dailyForecast,
      rawAlerts: [],
    };
  }, []);

  /**
   * Fetch weather for given coordinates
   */
  const fetchWeatherForLocation = useCallback(async (loc) => {
    setLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams({
        latitude: loc.lat,
        longitude: loc.lon,
        current: [
          'temperature_2m',
          'relative_humidity_2m',
          'apparent_temperature',
          'weather_code',
          'wind_speed_10m',
          'wind_direction_10m',
          'wind_gusts_10m',
          'pressure_msl',
          'cloud_cover',
        ].join(','),
        hourly: [
          'temperature_2m',
          'relative_humidity_2m',
          'wind_speed_10m',
          'precipitation_probability',
          'weather_code',
        ].join(','),
        daily: [
          'temperature_2m_max',
          'temperature_2m_min',
          'precipitation_probability_max',
          'wind_speed_10m_max',
          'sunrise',
          'sunset',
          'weather_code',
          'uv_index_max',
        ].join(','),
        timezone: 'auto',
        forecast_days: '7',
      });

      const url = `${OPEN_METEO_BASE}?${params.toString()}`;
      const res = await fetch(url);

      if (!res.ok) {
        throw new Error(`Open-Meteo API Error ${res.status}: ${res.statusText}`);
      }

      const data = await res.json();
      const normalized = normalizeOpenMeteo(data, loc);
      setWeatherData(normalized);

      const result = analyzeWeather({
        temperature: normalized.temperature,
        humidity: normalized.humidity,
        windSpeed: normalized.windSpeed,
        precipProbability: normalized.precipProbability,
      });
      setAnalysis(result);
      setLastUpdated(new Date());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [normalizeOpenMeteo]);

  /**
   * Master function: get location → fetch weather
   */
  const fetchLocationAndWeather = useCallback(async () => {
    // If override data is provided (mock mode), skip geolocation
    if (overrideData) {
      const loc = location || DEFAULT_LOCATION;
      const normalized = normalizeOpenMeteo(overrideData, loc);
      setWeatherData(normalized);
      const result = analyzeWeather({
        temperature: normalized.temperature,
        humidity: normalized.humidity,
        windSpeed: normalized.windSpeed,
        precipProbability: normalized.precipProbability,
      });
      setAnalysis(result);
      setLoading(false);
      setLocating(false);
      setLastUpdated(new Date());
      return;
    }

    setLocating(true);
    setLocationError(null);

    try {
      const coords = await getCurrentPosition();
      // Reverse geocode for a friendly name
      const placeName = await reverseGeocode(coords.lat, coords.lon);
      const loc = {
        lat: coords.lat,
        lon: coords.lon,
        name: placeName || `${coords.lat.toFixed(4)}, ${coords.lon.toFixed(4)}`,
      };
      setLocation(loc);
      setLocating(false);
      await fetchWeatherForLocation(loc);
    } catch (geoErr) {
      setLocationError(geoErr.message);
      setLocating(false);
      // Fall back to Gurgaon default
      const fallback = DEFAULT_LOCATION;
      setLocation(fallback);
      await fetchWeatherForLocation(fallback);
    }
  }, [overrideData, location, normalizeOpenMeteo, fetchWeatherForLocation]);

  /**
   * Refresh weather only (without re-running geolocation)
   */
  const refetchWeather = useCallback(async () => {
    if (overrideData) {
      fetchLocationAndWeather();
      return;
    }
    const loc = location || DEFAULT_LOCATION;
    await fetchWeatherForLocation(loc);
  }, [overrideData, location, fetchWeatherForLocation, fetchLocationAndWeather]);

  // Initial load: get location + weather
  useEffect(() => {
    fetchLocationAndWeather();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [overrideData]);

  // Auto-refresh weather every 10 minutes (without re-geolocating)
  useEffect(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    intervalRef.current = setInterval(() => {
      if (!overrideData) {
        const loc = location || DEFAULT_LOCATION;
        fetchWeatherForLocation(loc);
      }
    }, 10 * 60 * 1000);
    return () => clearInterval(intervalRef.current);
  }, [location, overrideData, fetchWeatherForLocation]);

  return {
    weatherData,
    analysis,
    loading,
    locating,
    error,
    locationError,
    lastUpdated,
    refetch: refetchWeather,
    refreshLocation: fetchLocationAndWeather,
  };
}

export default useWeatherShield;
