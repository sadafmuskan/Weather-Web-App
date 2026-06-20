const WEATHER_BASE = 'https://api.open-meteo.com';
const GEO_BASE = 'https://geocoding-api.open-meteo.com';
const AQI_BASE = 'https://air-quality-api.open-meteo.com';
const NOMINATIM_BASE = 'https://nominatim.openstreetmap.org';

// WMO weather codes → OpenWeatherMap-compatible codes (so existing icon/alert logic works)
const WMO_TO_OWM = {
  0: 800, 1: 801, 2: 802, 3: 804,
  45: 741, 48: 741,
  51: 300, 53: 301, 55: 302,
  56: 311, 57: 312,
  61: 500, 63: 501, 65: 502,
  66: 511, 67: 511,
  71: 600, 73: 601, 75: 602,
  77: 611,
  80: 520, 81: 521, 82: 522,
  85: 621, 86: 622,
  95: 211, 96: 221, 99: 221,
};

const WMO_DESC = {
  0: 'Clear sky', 1: 'Mainly clear', 2: 'Partly cloudy', 3: 'Overcast',
  45: 'Fog', 48: 'Icy fog',
  51: 'Light drizzle', 53: 'Moderate drizzle', 55: 'Heavy drizzle',
  56: 'Light freezing drizzle', 57: 'Heavy freezing drizzle',
  61: 'Slight rain', 63: 'Moderate rain', 65: 'Heavy rain',
  66: 'Light freezing rain', 67: 'Heavy freezing rain',
  71: 'Slight snowfall', 73: 'Moderate snowfall', 75: 'Heavy snowfall',
  77: 'Snow grains',
  80: 'Slight showers', 81: 'Moderate showers', 82: 'Violent showers',
  85: 'Slight snow showers', 86: 'Heavy snow showers',
  95: 'Thunderstorm', 96: 'Thunderstorm with hail', 99: 'Heavy thunderstorm with hail',
};

// Treat local ISO time as UTC so formatTime/getDayName display correctly with timezone=0
const isoToTs = (iso) => Math.floor(new Date(iso + 'Z').getTime() / 1000);

const wmoOwm = (code) => WMO_TO_OWM[code] ?? 800;
const wmoDesc = (code) => WMO_DESC[code] ?? 'Unknown';

const euroAqiToLevel = (aqi) => {
  if (aqi < 20) return 1;
  if (aqi < 40) return 2;
  if (aqi < 60) return 3;
  if (aqi < 80) return 4;
  return 5;
};

export const searchCities = async (query) => {
  const res = await fetch(
    `${GEO_BASE}/v1/search?name=${encodeURIComponent(query)}&count=5&language=en&format=json`
  );
  if (!res.ok) throw new Error('City search failed');
  const data = await res.json();
  if (!data.results) return [];
  return data.results.map(r => ({
    name: r.name,
    lat: r.latitude,
    lon: r.longitude,
    country: r.country_code,
    state: r.admin1,
  }));
};

const buildWeatherData = (weatherData, aqiData, cityName, countryCode) => {
  const curr = weatherData.current;
  const hourly = weatherData.hourly;
  const daily = weatherData.daily;
  const wmoCode = curr.weather_code;

  const current = {
    id: `${Math.round(weatherData.latitude * 100)}_${Math.round(weatherData.longitude * 100)}`,
    name: cityName,
    coord: { lat: weatherData.latitude, lon: weatherData.longitude },
    timezone: 0,
    dt: isoToTs(curr.time),
    sys: {
      country: countryCode,
      sunrise: isoToTs(daily.sunrise[0]),
      sunset: isoToTs(daily.sunset[0]),
    },
    main: {
      temp: curr.temperature_2m,
      feels_like: curr.apparent_temperature,
      humidity: curr.relative_humidity_2m,
      pressure: Math.round(curr.surface_pressure),
    },
    weather: [{
      id: wmoOwm(wmoCode),
      description: wmoDesc(wmoCode),
    }],
    wind: {
      speed: curr.wind_speed_10m / 3.6,  // km/h → m/s; components multiply by 3.6 to display
      deg: curr.wind_direction_10m,
    },
    clouds: { all: curr.cloud_cover },
    visibility: 10000,
  };

  // Find the hourly index closest to current time, aligned to 3-hour boundary
  const currTs = isoToTs(curr.time);
  let startIdx = 0;
  for (let i = 0; i < hourly.time.length; i++) {
    if (isoToTs(hourly.time[i]) >= currTs) { startIdx = i; break; }
  }
  startIdx = Math.floor(startIdx / 3) * 3;

  const forecastList = [];
  for (let i = startIdx; i < Math.min(startIdx + 120, hourly.time.length); i += 3) {
    forecastList.push({
      dt: isoToTs(hourly.time[i]),
      main: {
        temp: hourly.temperature_2m[i],
        humidity: hourly.relative_humidity_2m[i],
        pressure: 1013,
      },
      weather: [{
        id: wmoOwm(hourly.weather_code[i]),
        description: wmoDesc(hourly.weather_code[i]),
      }],
      wind: {
        speed: hourly.wind_speed_10m[i] / 3.6,
        deg: hourly.wind_direction_10m[i],
      },
      pop: (hourly.precipitation_probability[i] ?? 0) / 100,
    });
  }

  const forecast = {
    list: forecastList,
    city: { timezone: 0, name: cityName, country: countryCode },
  };

  let aqi = { list: [{ main: { aqi: 1 }, components: { pm2_5: 0, pm10: 0, o3: 0, no2: 0, so2: 0, co: 0 } }] };
  if (aqiData?.current) {
    const a = aqiData.current;
    aqi = {
      list: [{
        main: { aqi: euroAqiToLevel(a.european_aqi ?? 0) },
        components: {
          pm2_5: a.pm2_5 ?? 0,
          pm10: a.pm10 ?? 0,
          o3: a.ozone ?? 0,
          no2: a.nitrogen_dioxide ?? 0,
          so2: a.sulphur_dioxide ?? 0,
          co: a.carbon_monoxide ?? 0,
        },
      }],
    };
  }

  return { current, forecast, aqi };
};

export const fetchWeatherByCoords = async (lat, lon, cityName = null, countryCode = '') => {
  const [weatherRes, aqiRes, geoRes] = await Promise.all([
    fetch(
      `${WEATHER_BASE}/v1/forecast?latitude=${lat}&longitude=${lon}` +
      `&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,cloud_cover,surface_pressure,wind_speed_10m,wind_direction_10m` +
      `&hourly=temperature_2m,relative_humidity_2m,precipitation_probability,weather_code,wind_speed_10m,wind_direction_10m` +
      `&daily=sunrise,sunset` +
      `&timezone=auto&forecast_days=7`
    ),
    fetch(
      `${AQI_BASE}/v1/air-quality?latitude=${lat}&longitude=${lon}` +
      `&current=european_aqi,pm2_5,pm10,nitrogen_dioxide,ozone,sulphur_dioxide,carbon_monoxide&timezone=auto`
    ),
    !cityName
      ? fetch(`${NOMINATIM_BASE}/reverse?lat=${lat}&lon=${lon}&format=json`, {
          headers: { 'Accept-Language': 'en', 'User-Agent': 'WeatherNow/1.0' },
        })
      : Promise.resolve(null),
  ]);

  if (!weatherRes.ok) throw new Error('Weather fetch failed');
  const weatherData = await weatherRes.json();
  const aqiData = aqiRes.ok ? await aqiRes.json() : null;

  if (!cityName && geoRes?.ok) {
    const geo = await geoRes.json();
    cityName = geo.address?.city
      || geo.address?.town
      || geo.address?.village
      || geo.display_name?.split(',')[0]
      || 'Unknown Location';
    countryCode = (geo.address?.country_code ?? '').toUpperCase();
  }

  return buildWeatherData(weatherData, aqiData, cityName ?? 'Unknown', countryCode);
};

export const fetchWeatherByCity = async (cityName, country) => {
  const query = country ? `${cityName} ${country}` : cityName;
  const geoRes = await fetch(
    `${GEO_BASE}/v1/search?name=${encodeURIComponent(query)}&count=1&language=en&format=json`
  );
  if (!geoRes.ok) throw new Error('Geocoding failed');
  const geoData = await geoRes.json();
  if (!geoData.results?.length) throw new Error('City not found');
  const { latitude, longitude, name, country_code } = geoData.results[0];
  return fetchWeatherByCoords(latitude, longitude, name, country_code);
};