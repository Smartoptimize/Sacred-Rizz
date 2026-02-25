import React from "react";
import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

interface EmotionData {
  toneWarmth: number;
  vocalConfidence: number;
}

interface EmotionGraphProps {
  data: EmotionData[];
}

export default function EmotionGraph({ data }: EmotionGraphProps) {
  return (
    <div style={{ background: "#120808", padding: 20, borderRadius: 14, marginTop: 20 }}>
      <h3 style={{ color: "#F7ECFF", marginBottom: 10 }}>Emotional Resonance</h3>
      <Line
        data={{
          labels: data.map((_, i) => i + 1),
          datasets: [
            {
              label: "Warmth",
              data: data.map(d => d.toneWarmth),
              borderColor: "#ff4ea3",
              backgroundColor: "rgba(255, 78, 163, 0.5)",
            },
            {
              label: "Confidence",
              data: data.map(d => d.vocalConfidence),
              borderColor: "#7f5cff",
              backgroundColor: "rgba(127, 92, 255, 0.5)",
            }
          ]
        }}
        options={{
            responsive: true,
            scales: {
                y: {
                    beginAtZero: true,
                    max: 20,
                    grid: { color: "rgba(255,255,255,0.1)" }
                },
                x: {
                    grid: { color: "rgba(255,255,255,0.1)" }
                }
            },
            plugins: {
                legend: { labels: { color: "#F7ECFF" } }
            }
        }}
      />
    </div>
  );
}
