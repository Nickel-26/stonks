import React, { useEffect } from "react";
import { Chart, registerables } from 'chart.js';

const InsightsChart = (props) => {
  const { id, labels = [], costs = [], currents = [], styleSet } = props;
  Chart.register(...registerables);

  useEffect(() => {
    let mounted = true;

    const ctx = document.getElementById(id);
    const data = {
      labels: [],
      datasets: [
        {
          data: [],
          label: 'Cost Basis',
          backgroundColor: '#2563EB',
          borderColor: '#2563EB'
        },
        {
          data: [],
          label: 'Current Value',
          backgroundColor: '#16A34A',
          borderColor: '#16A34A'
        }
      ]
    }

    const optionsSet = {
      animation: true,
      plugins: {
        legend: {
          display: true
        },
      },
      responsive: true,
      scales: {
        x: {
          display: true
        },
        y: {
          display: true
        }
      }
    }

    const chartDrawn = new Chart(ctx, {
      type: 'bar',
      data: data,
      options: optionsSet
    });

    if (mounted) {
      // populate provided arrays
      labels.forEach((lab, idx) => {
        data.labels.push(lab);
        data.datasets[0].data.push(Number(costs[idx] ?? 0));
        data.datasets[1].data.push(Number(currents[idx] ?? 0));
      });
      chartDrawn.update();
    }

    return () => {
      mounted = false
      chartDrawn.destroy();
    }
  }, [id, labels, costs, currents])

  return (
    <div className={styleSet}>
      <canvas id={id}></canvas>
    </div>
  );
}

export default InsightsChart;