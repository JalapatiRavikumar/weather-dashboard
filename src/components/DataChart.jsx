import {
  Bar,
  BarChart,
  Brush,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

function DataChart({ title, data, lines, barKey }) {
  const minChartWidth = Math.max(760, data.length * 65)

  return (
    <section className="chart-card">
      <h3>{title}</h3>
      <div className="chart-scroll">
        <div style={{ width: `${minChartWidth}px`, height: '320px' }}>
          <ResponsiveContainer width="100%" height="100%">
            {barKey ? (
              <BarChart data={data}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="label" minTickGap={10} />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey={barKey.key} fill={barKey.color} name={barKey.name} />
                <Brush dataKey="label" height={28} travellerWidth={12} />
              </BarChart>
            ) : (
              <LineChart data={data}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="label" minTickGap={10} />
                <YAxis />
                <Tooltip />
                <Legend />
                {lines.map((line) => (
                  <Line
                    key={line.key}
                    type="monotone"
                    dataKey={line.key}
                    stroke={line.color}
                    dot={false}
                    strokeWidth={2}
                    name={line.name}
                    connectNulls
                  />
                ))}
                <Brush dataKey="label" height={28} travellerWidth={12} />
              </LineChart>
            )}
          </ResponsiveContainer>
        </div>
      </div>
    </section>
  )
}

export default DataChart
