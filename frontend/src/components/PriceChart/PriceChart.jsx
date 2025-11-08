import React, { useEffect } from "react";
import { Chart, registerables } from 'chart.js';

const PriceChart = (props) => {
  const { id, legendDisplay, xDisplay, yDisplay, socket, ticker, currPrice, styleSet } = props;
  Chart.register(...registerables);

  useEffect(() => {
    let mounted = true;

    const ctx = document.getElementById(id);
    const seed = Number(currPrice);
    const seedVal = Number.isFinite(seed) ? seed : 0;
      const storageKey = `chart:${ticker}`;
      let persisted;
      try {
        persisted = JSON.parse(localStorage.getItem(storageKey));
      } catch (e) {
        persisted = null;
      }
      const initialLabels = Array.isArray(persisted?.labels) && persisted.labels.length ? persisted.labels : [Date.now()];
      const initialData = Array.isArray(persisted?.data) && persisted.data.length ? persisted.data : [Number(seedVal.toFixed(2))];

      const data = {
        labels: initialLabels,
        datasets: [{
          data: initialData,
        label: 'Price',
        backgroundColor: '#10B981',
        borderColor: '#10B981'
      }]
    }

    const optionsSet = {
      animation: true,
      plugins: {
        legend: {
          display: legendDisplay
        },
      },
      responsive: true,
      scales: {
        x: {
          display: xDisplay
        },
        y: {
          display: yDisplay
        }
      }
    }

    const chartDrawn = new Chart(ctx, {
      type: 'line',
      data: data,
      options: optionsSet
    });

      let prevMsg = typeof persisted?.prev === 'number' ? persisted.prev : seedVal;
    socket.on(ticker, msg => {
      if (mounted) {
        let length = data.labels.length;
        if (length >= 5) {
          data.datasets[0].data.shift()
          data.labels.shift()
        }
        if(msg > prevMsg) {
          data.datasets[0].borderColor = '#10B981';
          data.datasets[0].backgroundColor = '#10B981';
        } else {
          data.datasets[0].borderColor = '#EF4444';
          data.datasets[0].backgroundColor = '#EF4444';
        }
        prevMsg = msg;
        data.labels.push(new Date().getTime())
        data.datasets[0].data.push(parseFloat(msg)).toFixed(2);
          chartDrawn.update()

          // persist last seen points for this ticker so the chart doesn't reset on page refresh
          try {
            localStorage.setItem(storageKey, JSON.stringify({
              labels: data.labels,
              data: data.datasets[0].data,
              prev: prevMsg
            }));
          } catch (e) {
            // ignore storage failures
          }
      }
    });

    return () => {
      mounted = false
      chartDrawn.destroy();
    }
  }, [id, legendDisplay, xDisplay, yDisplay, socket, ticker, currPrice]);



  return (
    <div className={styleSet}>
      <canvas id={id}></canvas>
    </div>
  );
}

export default PriceChart;