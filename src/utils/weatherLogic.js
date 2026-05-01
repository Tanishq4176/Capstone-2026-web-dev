/**
 * KisanShield Weather Logic Engine
 * Analyzes weather parameters and returns actionable agricultural alerts.
 *
 * OpenWeatherMap One Call API 3.0 uses metric units:
 *   - Temperature: Celsius
 *   - Wind Speed: metre/sec (converted to km/h internally)
 *   - Humidity: %
 *   - Precipitation Probability (pop): 0–1 (0% to 100%)
 */

/**
 * Severity levels for alerts
 */
export const SEVERITY = {
  CRITICAL: 'critical',
  WARNING: 'warning',
  WATCH: 'watch',
  SAFE: 'safe',
};

/**
 * Convert wind speed from m/s (OpenWeatherMap metric) to km/h
 */
export function msToKmh(ms) {
  return ms * 3.6;
}

/**
 * Analyze weather conditions and generate action alerts for farmers.
 *
 * @param {object} params
 * @param {number} params.temperature   - Temperature in °C
 * @param {number} params.humidity       - Relative humidity in %
 * @param {number} params.windSpeed      - Wind speed in m/s (API default for metric)
 * @param {number} params.precipProbability - Precipitation probability 0–1
 * @returns {{ alerts: Array, overallSeverity: string, bannerMessage: string, bannerColor: string }}
 */
export function analyzeWeather({ temperature, humidity, windSpeed, precipProbability }) {
  const alerts = [];
  const windKmh = msToKmh(windSpeed);
  const precipPercent = Math.round(precipProbability * 100);

  // ── Frost Alert (Temp < 4°C) ──
  if (temperature < 4) {
    const isSevereFrost = temperature < 0;
    alerts.push({
      id: 'frost',
      type: 'Frost Alert',
      severity: isSevereFrost ? SEVERITY.CRITICAL : SEVERITY.WARNING,
      icon: '❄️',
      title: isSevereFrost ? 'Severe Frost Warning' : 'Frost Warning',
      message: `Temperature is ${temperature.toFixed(1)}°C — risk of frost damage to crops.`,
      actions: [
        'Cover sensitive crops with frost cloth or mulch immediately',
        'Irrigate fields lightly — wet soil retains heat better',
        'Move potted plants indoors or to sheltered areas',
        isSevereFrost ? 'Delay sowing — soil is too cold for germination' : 'Monitor overnight temperatures closely',
      ],
    });
  }

  // ── Heatwave Alert (Temp > 40°C) ──
  if (temperature > 40) {
    const isExtremeHeat = temperature > 45;
    alerts.push({
      id: 'heatwave',
      type: 'Heatwave Alert',
      severity: isExtremeHeat ? SEVERITY.CRITICAL : SEVERITY.WARNING,
      icon: '🔥',
      title: isExtremeHeat ? 'Extreme Heat Emergency' : 'Heatwave Warning',
      message: `Temperature is ${temperature.toFixed(1)}°C — crop heat stress likely.`,
      actions: [
        'Increase irrigation frequency — water early morning or late evening',
        'Apply shade nets over vulnerable crops',
        'Avoid midday fieldwork — risk of heat exhaustion for workers',
        'Mulch around root zones to conserve soil moisture',
      ],
    });
  }

  // ── High Wind Alert (> 15 km/h) ──
  if (windKmh > 15) {
    const isStorm = windKmh > 40;
    const isSevereWind = windKmh > 25;
    let severity = SEVERITY.WATCH;
    if (isStorm) severity = SEVERITY.CRITICAL;
    else if (isSevereWind) severity = SEVERITY.WARNING;

    alerts.push({
      id: 'high-wind',
      type: 'High Wind Alert',
      severity,
      icon: '💨',
      title: isStorm ? 'Storm-Force Winds' : isSevereWind ? 'Strong Wind Warning' : 'High Wind Advisory',
      message: `Wind speed is ${windKmh.toFixed(1)} km/h — structural and crop damage possible.`,
      actions: [
        'Secure greenhouse panels and polytunnels',
        'Stake tall crops (maize, sugarcane, sunflower)',
        isStorm ? 'Suspend all spraying operations immediately' : 'Avoid pesticide/fertiliser spraying — drift risk',
        'Anchor irrigation pipes and drip lines',
      ],
    });
  }

  // ── Heavy Rain / Precipitation Alert ──
  if (precipProbability > 0.7) {
    alerts.push({
      id: 'precipitation',
      type: 'Heavy Rain Alert',
      severity: precipProbability > 0.9 ? SEVERITY.WARNING : SEVERITY.WATCH,
      icon: '🌧️',
      title: precipProbability > 0.9 ? 'Heavy Rain Warning' : 'Rain Watch',
      message: `${precipPercent}% probability of precipitation — plan accordingly.`,
      actions: [
        'Ensure field drainage channels are clear',
        'Postpone harvesting of grain/hay if possible',
        'Protect freshly applied fertilisers from wash-off',
        'Prepare waterlogging countermeasures for low-lying fields',
      ],
    });
  }

  // ── High Humidity Alert ──
  if (humidity > 85) {
    alerts.push({
      id: 'humidity',
      type: 'High Humidity Alert',
      severity: SEVERITY.WATCH,
      icon: '💧',
      title: 'High Humidity Advisory',
      message: `Humidity is ${humidity}% — fungal disease risk elevated.`,
      actions: [
        'Scout for early signs of blight, mildew, and rust',
        'Apply preventive fungicide if conditions persist',
        'Improve air circulation around crops by pruning',
        'Delay irrigation — excess moisture worsens disease pressure',
      ],
    });
  }

  // ── Determine overall severity ──
  const severityOrder = [SEVERITY.CRITICAL, SEVERITY.WARNING, SEVERITY.WATCH, SEVERITY.SAFE];
  let overallSeverity = SEVERITY.SAFE;
  for (const level of severityOrder) {
    if (alerts.some((a) => a.severity === level)) {
      overallSeverity = level;
      break;
    }
  }

  // ── Banner config ──
  const bannerConfig = {
    [SEVERITY.CRITICAL]: {
      message: '🚨 CRITICAL — Immediate Action Required!',
      color: 'var(--alert-critical)',
    },
    [SEVERITY.WARNING]: {
      message: '⚠️ WARNING — Take Protective Measures',
      color: 'var(--alert-warning)',
    },
    [SEVERITY.WATCH]: {
      message: '👁️ WATCH — Stay Alert & Monitor',
      color: 'var(--alert-watch)',
    },
    [SEVERITY.SAFE]: {
      message: '✅ ALL CLEAR — Conditions Favorable for Farming',
      color: 'var(--alert-safe)',
    },
  };

  return {
    alerts,
    overallSeverity,
    bannerMessage: bannerConfig[overallSeverity].message,
    bannerColor: bannerConfig[overallSeverity].color,
  };
}
