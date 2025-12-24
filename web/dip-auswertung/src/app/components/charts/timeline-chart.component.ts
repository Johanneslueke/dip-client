// src/app/components/charts/timeline-chart.component.ts
import { Component, Input, OnChanges } from "@angular/core";
import { BaseChartComponent } from "./base-chart.component";
import type { EChartsOption } from "echarts";

interface TimelineDataPoint {
  wp: number;
  fastTrack: number;
  normal: number;
  slow: number;
}

@Component({
  selector: "app-timeline-chart",
  standalone: true,
  imports: [BaseChartComponent],
  template: `
    <app-base-chart [options]="chartOptions" [height]="height">
    </app-base-chart>
  `,
})
export class TimelineChartComponent implements OnChanges {
  @Input() data!: TimelineDataPoint[];
  @Input() height: number = 400;

  chartOptions: EChartsOption = {};

  ngOnChanges(): void {
    this.updateChart();
  }

  private updateChart(): void {
    const wahlperioden = this.data.map((d) => `WP ${d.wp}`);
    const fastTrack = this.data.map((d) => d.fastTrack);
    const normal = this.data.map((d) => d.normal);
    const slow = this.data.map((d) => d.slow);

    this.chartOptions = {
      title: {
        text: "Gesetzgebungsgeschwindigkeit über Wahlperioden",
        left: "center",
      },
      tooltip: {
        trigger: "axis",
        axisPointer: {
          type: "shadow",
        },
      },
      legend: {
        data: ["Fast-track (≤30d)", "Normal (31-180d)", "Slow (>180d)"],
        bottom: 10,
      },
      grid: {
        left: "3%",
        right: "4%",
        bottom: "15%",
        containLabel: true,
      },
      xAxis: {
        type: "category",
        data: wahlperioden,
      },
      yAxis: {
        type: "value",
        name: "Anzahl Gesetze",
      },
      series: [
        {
          name: "Fast-track (≤30d)",
          type: "bar",
          stack: "total",
          data: fastTrack,
          itemStyle: {
            color: "#5470c6",
          },
        },
        {
          name: "Normal (31-180d)",
          type: "bar",
          stack: "total",
          data: normal,
          itemStyle: {
            color: "#91cc75",
          },
        },
        {
          name: "Slow (>180d)",
          type: "bar",
          stack: "total",
          data: slow,
          itemStyle: {
            color: "#ee6666",
          },
        },
      ],
    };
  }
}