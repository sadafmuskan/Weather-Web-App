export const getWeatherIcon = (code, isDay = true) => {
  if (code >= 200 && code < 300) return '⛈️';
  if (code >= 300 && code < 400) return '🌦️';
  if (code >= 500 && code < 600) return code === 511 ? '🌨️' : '🌧️';
  if (code >= 600 && code < 700) return '❄️';
  if (code >= 700 && code < 800) return '🌫️';
  if (code === 800) return isDay ? '☀️' : '🌙';
  if (code === 801) return '🌤️';
  if (code === 802) return '⛅';
  if (code >= 803) return '☁️';
  return '🌡️';
};

export const getWindDirection = (degrees) => {
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  return dirs[Math.round(degrees / 45) % 8];
};

export const formatTime = (timestamp, timezone = 0) => {
  const date = new Date((timestamp + timezone) * 1000);
  const hours = date.getUTCHours();
  const minutes = String(date.getUTCMinutes()).padStart(2, '0');
  return `${hours === 0 ? 12 : hours > 12 ? hours - 12 : hours}:${minutes} ${hours < 12 ? 'AM' : 'PM'}`;
};

export const formatHour = (timestamp, timezone = 0) => {
  const date = new Date((timestamp + timezone) * 1000);
  const h = date.getUTCHours();
  return h === 0 ? '12 AM' : h < 12 ? `${h} AM` : h === 12 ? '12 PM' : `${h - 12} PM`;
};

export const getDayName = (timestamp, timezone = 0, short = false) => {
  const date = new Date((timestamp + timezone) * 1000);
  const days = short
    ? ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
    : ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  return days[date.getUTCDay()];
};

export const getAQILabel = (aqi) => {
  const labels = ['', 'Good', 'Fair', 'Moderate', 'Poor', 'Very Poor'];
  return labels[aqi] || 'Unknown';
};

export const getAQIColor = (aqi) => {
  const colors = ['', '#10B981', '#60A5FA', '#F59E0B', '#EF4444', '#7C3AED'];
  return colors[aqi] || '#94A3B8';
};

export const groupForecastByDay = (forecastList, timezone = 0) => {
  const days = {};
  forecastList.forEach(item => {
    const date = new Date((item.dt + timezone) * 1000);
    const key = `${date.getUTCFullYear()}-${date.getUTCMonth()}-${date.getUTCDate()}`;
    if (!days[key]) {
      days[key] = { dt: item.dt, temps: [], weather: item.weather[0], humidity: [], wind: [], pop: 0 };
    }
    days[key].temps.push(item.main.temp);
    days[key].humidity.push(item.main.humidity);
    days[key].wind.push(item.wind.speed);
    if ((item.pop || 0) > days[key].pop) days[key].pop = item.pop;
  });
  return Object.values(days).map(day => ({
    ...day,
    maxTemp: Math.max(...day.temps),
    minTemp: Math.min(...day.temps),
    avgHumidity: Math.round(day.humidity.reduce((a, b) => a + b, 0) / day.humidity.length),
  })).slice(0, 7);
};

export const generateAlerts = (current) => {
  const alerts = [];
  const temp = current.main.temp;
  const windKmh = current.wind.speed * 3.6;
  const code = current.weather[0].id;
  const humidity = current.main.humidity;

  if (temp >= 38) alerts.push({ type: 'error', title: 'Extreme Heat Warning', message: `Temperature of ${Math.round(temp)}°C is dangerously high. Stay hydrated and avoid direct sun.` });
  if (temp <= -5) alerts.push({ type: 'warning', title: 'Freeze Warning', message: `Temperature of ${Math.round(temp)}°C — risk of icy conditions.` });
  if (windKmh >= 62) alerts.push({ type: 'error', title: 'High Wind Warning', message: `Wind gusts of ${Math.round(windKmh)} km/h. Avoid outdoor activities.` });
  else if (windKmh >= 40) alerts.push({ type: 'warning', title: 'Wind Advisory', message: `Winds of ${Math.round(windKmh)} km/h may cause travel disruption.` });
  if (code >= 200 && code < 300) alerts.push({ type: 'error', title: 'Thunderstorm Warning', message: 'Active thunderstorms in the area. Seek indoor shelter.' });
  if (code >= 602 && code <= 622) alerts.push({ type: 'warning', title: 'Heavy Snow Alert', message: 'Heavy snowfall expected — road travel may be hazardous.' });
  if (humidity >= 90 && temp >= 25) alerts.push({ type: 'info', title: 'High Humidity', message: `Humidity at ${humidity}% — heat index may feel extreme outdoors.` });

  return alerts;
};
