import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Line, Bar, Doughnut } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export default function TrendsCharts({ summary }) {
  const dataset = summary?.historical_dataset || {};
  const yearly = dataset?.yearly_incidents || [];
  const monthly = dataset?.monthly_incidents || [];
  const seasonal = dataset?.seasonal_incidents || [];
  const impacts = dataset?.impact_totals || {};

  const commonOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false
      },
      tooltip: {
        backgroundColor: '#ffffff',
        titleColor: '#0f1f17',
        bodyColor: '#334139',
        borderColor: '#cbd5ce',
        borderWidth: 1,
        padding: 9,
        displayColors: false
      }
    },
    scales: {
      x: {
        grid: {
          color: '#edf2ee',
          borderColor: 'transparent'
        },
        ticks: {
          color: '#64746b',
          font: { size: 10 }
        }
      },
      y: {
        grid: {
          color: '#edf2ee',
          borderColor: 'transparent'
        },
        ticks: {
          color: '#64746b',
          font: { size: 10 }
        }
      }
    }
  };

  const yearlyData = {
    labels: yearly.map(d => d.year),
    datasets: [
      {
        label: 'Recorded Incidents',
        data: yearly.map(d => d.count),
        borderColor: '#15803d',
        backgroundColor: 'rgba(21, 128, 61, 0.12)',
        fill: true,
        tension: 0.3,
        pointBackgroundColor: '#15803d',
        pointRadius: 3,
        pointHoverRadius: 5
      }
    ]
  };

  const monthlyData = {
    labels: monthly.map(d => d.month),
    datasets: [
      {
        label: 'Incidents',
        data: monthly.map(d => d.count),
        backgroundColor: monthly.map(d =>
          ['Sep', 'Oct', 'Nov', 'Dec'].includes(d.month)
            ? 'rgba(217, 119, 6, 0.78)'
            : 'rgba(21, 128, 61, 0.72)'
        ),
        borderColor: monthly.map(d =>
          ['Sep', 'Oct', 'Nov', 'Dec'].includes(d.month)
            ? '#b45309'
            : '#15803d'
        ),
        borderWidth: 1,
        borderRadius: 4
      }
    ]
  };

  const impactData = {
    labels: ['Crop', 'Property', 'Human Inj.', 'Human Death', 'Elephant Death', 'Elephant Inj.'],
    datasets: [
      {
        label: 'Recorded Count',
        data: [
          impacts.crop_damage ?? 807,
          impacts.property_damage ?? 780,
          impacts.human_injury ?? 511,
          impacts.human_death ?? 162,
          impacts.animal_death ?? 95,
          impacts.animal_injury ?? 29
        ],
        backgroundColor: [
          'rgba(217, 119, 6, 0.75)',
          'rgba(234, 88, 12, 0.75)',
          'rgba(220, 38, 38, 0.7)',
          'rgba(185, 28, 28, 0.88)',
          'rgba(2, 132, 199, 0.78)',
          'rgba(14, 116, 144, 0.78)'
        ],
        borderRadius: 4
      }
    ]
  };

  const seasonalData = {
    labels: seasonal.map(s => s.season),
    datasets: [
      {
        data: seasonal.map(s => s.count),
        backgroundColor: [
          '#15803d',
          '#0284c7',
          '#d97706',
          '#64748b'
        ],
        borderColor: '#ffffff',
        borderWidth: 2
      }
    ]
  };

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'right',
        labels: {
          color: '#334139',
          font: { size: 11 },
          boxWidth: 11
        }
      },
      tooltip: {
        backgroundColor: '#ffffff',
        titleColor: '#0f1f17',
        bodyColor: '#334139',
        borderColor: '#cbd5ce',
        borderWidth: 1,
        padding: 8
      }
    }
  };

  return (
    <div className="chart-dock-grid">
      <div className="chart-card">
        <div className="chart-card-header">
          <span className="chart-card-title">Yearly Records (2010–2024)</span>
          <span className="chart-card-subtitle">820 total events</span>
        </div>
        <div style={{ height: '170px' }}>
          <Line data={yearlyData} options={commonOptions} />
        </div>
      </div>

      <div className="chart-card">
        <div className="chart-card-header">
          <span className="chart-card-title">Monthly Distribution</span>
          <span className="chart-card-subtitle" style={{ color: '#b45309', fontWeight: 600 }}>
            Peak: Sep–Dec
          </span>
        </div>
        <div style={{ height: '170px' }}>
          <Bar data={monthlyData} options={commonOptions} />
        </div>
      </div>

      <div className="chart-card">
        <div className="chart-card-header">
          <span className="chart-card-title">Impact Categories</span>
          <span className="chart-card-subtitle">Occurrences (2010–2024)</span>
        </div>
        <div style={{ height: '170px' }}>
          <Bar data={impactData} options={commonOptions} />
        </div>
      </div>

      <div className="chart-card">
        <div className="chart-card-header">
          <span className="chart-card-title">Seasonal Split</span>
          <span className="chart-card-subtitle">Monsoon vs Winter</span>
        </div>
        <div style={{ height: '170px' }}>
          <Doughnut data={seasonalData} options={doughnutOptions} />
        </div>
      </div>
    </div>
  );
}
