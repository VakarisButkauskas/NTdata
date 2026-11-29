import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';
import {
  getPriceChartData,
  getPricePerSqmChartData,
  getAveragePriceByCityChartData
} from '../utils/chartData';

function ChartsPanel({ listings = [] }) {
  const priceChartData = getPriceChartData(listings);
  const pricePerSqmChartData = getPricePerSqmChartData(listings);
  const averagePriceByCityChartData = getAveragePriceByCityChartData(listings);

  return (
    <section className="charts-section">
      <h2>Grafinė analizė</h2>

      {listings.length === 0 ? (
        <div className="empty-comparison">
          Nėra duomenų grafikų atvaizdavimui.
        </div>
      ) : (
        <div className="charts-grid">
          <div className="chart-card">
            <h3>Kainos pagal skelbimus</h3>
            <div className="chart-wrapper">
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={priceChartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" hide />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="price" fill="#2563eb" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="chart-card">
            <h3>Kaina už m²</h3>
            <div className="chart-wrapper">
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={pricePerSqmChartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" hide />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="pricePerSqm" fill="#16a34a" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="chart-card full-width">
            <h3>Vidutinė kaina pagal miestą</h3>
            <div className="chart-wrapper">
              <ResponsiveContainer width="100%" height={320}>
                <BarChart data={averagePriceByCityChartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="city" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="averagePrice" fill="#ea580c" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default ChartsPanel;
