import React, { useEffect } from "react";
import ApexCharts from "apexcharts";

const generateHourWiseTimeSeries = (baseval, count, yrange) => {
  let i = 0;
  let series = [];
  while (i < count) {
    let x = baseval;
    let y =
      Math.floor(Math.random() * (yrange.max - yrange.min + 1)) + yrange.min;

    series.push([x, y]);
    baseval += 500000; // incrementing hour by 1
    i++;
  }
  return series;
};

const GraphDataindashboard = () => {
  useEffect(() => {
    // Set base time to 3 PM
    const baseTime = new Date("2024-08-10T15:00:00").getTime();

    const options = {
      series: [
        {
          name: "South",
          data: generateHourWiseTimeSeries(
            baseTime,
            5, // Generate data for 5 hours
            {
              min: 300,
              max: 3000,
            }
          ),
        },
        {
          name: "North",
          data: generateHourWiseTimeSeries(
            baseTime,
            5, // Generate data for 5 hours
            {
              min: 300,
              max: 30000,
            }
          ),
        },
        {
          name: "Central",
          data: generateHourWiseTimeSeries(
            baseTime,
            5, // Generate data for 5 hours
            {
              min: 30,
              max: 30000,
            }
          ),
        },
      ],
      chart: {
        type: "area",
        height: 300,
        stacked: true,
        events: {
          selection: function (chart, e) {
            console.log(new Date(e.xaxis.min));
          },
        },
      },
      colors: ["#008FFB", "#00E396", "#CED4DC"],
      dataLabels: {
        enabled: false,
      },
      stroke: {
        curve: "monotoneCubic",
      },
      fill: {
        type: "gradient",
        gradient: {
          opacityFrom: 0.6,
          opacityTo: 0.8,
        },
      },
      legend: {
        position: "top",
        horizontalAlign: "left",
      },
      xaxis: {
        type: "datetime",
        labels: {
          formatter: function (value) {
            return new Date(value).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            });
          },
        },
      },
    };

    const chart = new ApexCharts(document.querySelector("#chart"), options);
    chart.render();

    return () => {
      chart.destroy();
    };
  }, []);

  return <div id="chart">{/* Chart will be rendered here */}</div>;
};

export default GraphDataindashboard;
