import {
  AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import { formatHour } from '../utils/weatherUtils';
import { useTheme } from '../context/ThemeContext';

const ChartTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="chart-tooltip">
      <p className="ct-label">{label}</p>
      {payload.map(p => (
        <p key={p.dataKey} style={{ color: p.color }}>
          {p.name}: <strong>{p.value}{p.unit}</strong>
        </p>
      ))}
    </div>
  );
};

const WeatherCharts = ({ forecastList, timezone }) => {
  const { isDark } = useTheme();
  const textColor = isDark ? '#94A3B8' : '#64748B';
  const gridColor = isDark ? '#334155' : '#E2E8F0';

  const data = forecastList.slice(0, 8).map((item, i) => ({
    time: i === 0 ? 'Now' : formatHour(item.dt, timezone),
    temp: Math.round(item.main.temp),
    humidity: item.main.humidity,
    wind: parseFloat((item.wind.speed * 3.6).toFixed(1)),
    rain: Math.round((item.pop || 0) * 100),
  }));

  const axisProps = { tick: { fill: textColor, fontSize: 11 } };

  return (
    <div className="card charts-card">
      <h3 className="card-title">📊 Weather Charts</h3>
      <div className="charts-grid">
        <div className="chart-block">
          <h4 className="chart-sub">Temperature (°C)</h4>
          <ResponsiveContainer width="100%" height={140}>
            <AreaChart data={data}>
              <defs>
                <linearGradient id="gTemp" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
              <XAxis dataKey="time" {...axisProps} />
              <YAxis {...axisProps} />
              <Tooltip content={<ChartTooltip />} />
              <Area type="monotone" dataKey="temp" name="Temp" unit="°C" stroke="#3B82F6" fill="url(#gTemp)" strokeWidth={2} dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-block">
          <h4 className="chart-sub">Humidity (%)</h4>
          <ResponsiveContainer width="100%" height={140}>
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
              <XAxis dataKey="time" {...axisProps} />
              <YAxis domain={[0, 100]} {...axisProps} />
              <Tooltip content={<ChartTooltip />} />
              <Bar dataKey="humidity" name="Humidity" unit="%" fill="#60A5FA" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-block">
          <h4 className="chart-sub">Wind Speed (km/h)</h4>
          <ResponsiveContainer width="100%" height={140}>
            <AreaChart data={data}>
              <defs>
                <linearGradient id="gWind" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#FBBF24" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#FBBF24" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
              <XAxis dataKey="time" {...axisProps} />
              <YAxis {...axisProps} />
              <Tooltip content={<ChartTooltip />} />
              <Area type="monotone" dataKey="wind" name="Wind" unit=" km/h" stroke="#FBBF24" fill="url(#gWind)" strokeWidth={2} dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-block">
          <h4 className="chart-sub">Precipitation Chance (%)</h4>
          <ResponsiveContainer width="100%" height={140}>
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
              <XAxis dataKey="time" {...axisProps} />
              <YAxis domain={[0, 100]} {...axisProps} />
              <Tooltip content={<ChartTooltip />} />
              <Bar dataKey="rain" name="Rain prob." unit="%" fill="#10B981" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default WeatherCharts;
