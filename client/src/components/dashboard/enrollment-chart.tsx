import { useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Chart, registerables } from "chart.js";

Chart.register(...registerables);

export default function EnrollmentChart() {
  const chartRef = useRef<HTMLCanvasElement>(null);
  const chartInstance = useRef<Chart | null>(null);

  useEffect(() => {
    if (chartRef.current) {
      const ctx = chartRef.current.getContext("2d");
      
      if (ctx) {
        // Destroy existing chart if it exists
        if (chartInstance.current) {
          chartInstance.current.destroy();
        }

        chartInstance.current = new Chart(ctx, {
          type: "doughnut",
          data: {
            labels: ["Computer Science", "Engineering", "Business", "Arts", "Science"],
            datasets: [
              {
                data: [35, 25, 20, 12, 8],
                backgroundColor: [
                  "hsl(210, 100%, 50%)",
                  "hsl(186, 100%, 38%)",
                  "hsl(36, 100%, 50%)",
                  "hsl(142, 76%, 36%)",
                  "hsl(350, 89%, 60%)",
                ],
              },
            ],
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: {
                position: "bottom",
              },
            },
          },
        });
      }
    }

    return () => {
      if (chartInstance.current) {
        chartInstance.current.destroy();
      }
    };
  }, []);

  return (
    <Card data-testid="enrollment-chart">
      <CardHeader>
        <CardTitle className="text-lg font-semibold text-foreground">
          Student Enrollment by Department
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-[200px]">
          <canvas ref={chartRef} />
        </div>
      </CardContent>
    </Card>
  );
}
