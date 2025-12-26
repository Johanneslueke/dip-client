// src/app/components/charts/timeline-chart.component.ts
import { Component, Input, OnChanges, Output, EventEmitter } from "@angular/core";
import { CommonModule } from "@angular/common";
import { BaseChartComponent } from "./base-chart.component";
import type { EChartsOption } from "echarts";

interface TimelineDataPoint {
  wp?: number;
  year?: number;
  fastTrack: number;
  normal: number;
  slow: number;
}

@Component({
  selector: "app-timeline-chart",
  standalone: true,
  imports: [CommonModule, BaseChartComponent],
  template: `
    <div class="timeline-chart-container">
      @if (breadcrumb) {
        <div class="breadcrumb">
          <button class="breadcrumb-button" (click)="onDrillUp()">
            ← {{ breadcrumb }}
          </button>
        </div>
      }
      <app-base-chart
        [options]="chartOptions"
        [height]="height"
        (chartClick)="onChartClick($event)">
      </app-base-chart>
    </div>
  `,
  styles: [`
    .timeline-chart-container {
      position: relative;
    }
    .breadcrumb {
      margin-bottom: 1rem;
      padding: 0.5rem 0;
    }
    .breadcrumb-button {
      background: #f0f0f0;
      border: 1px solid #d0d0d0;
      border-radius: 4px;
      padding: 0.5rem 1rem;
      cursor: pointer;
      font-size: 0.9rem;
      transition: all 0.2s;
    }
    .breadcrumb-button:hover {
      background: #e0e0e0;
      border-color: #b0b0b0;
    }
  `]
})
export class TimelineChartComponent implements OnChanges {
  @Input() data!: TimelineDataPoint[];
  @Input() height: number = 400;
  @Input() isDrillDown: boolean = false;
  @Input() breadcrumb: string = '';

  @Output() drillDown = new EventEmitter<number>();
  @Output() drillUp = new EventEmitter<void>();
  @Output() yearClick = new EventEmitter<{ year: number; wp: number }>();

  chartOptions: EChartsOption = {};

  ngOnChanges(): void {
    this.updateChart();
  }

  onDrillUp(): void {
    this.drillUp.emit();
  }

  onChartClick(params: any): void {
    if (params.dataIndex !== undefined) {
      const dataPoint = this.data[params.dataIndex];

      if (!this.isDrillDown && dataPoint.wp !== undefined) {
        // Drill down from WP to years
        this.drillDown.emit(dataPoint.wp);
      } else if (this.isDrillDown && dataPoint.year !== undefined) {
        // Click on year - emit yearClick with year and wp
        const wp = this.extractWPFromBreadcrumb();
        this.yearClick.emit({ year: dataPoint.year, wp });
      }
    }
  }

  private extractWPFromBreadcrumb(): number {
    // Extract WP number from breadcrumb text like "Zurück zur Übersicht (aus WP 19)"
    const match = this.breadcrumb.match(/WP (\d+)/);
    return match ? parseInt(match[1]) : 0;
  }

  private updateChart(): void {
    const labels = this.data.map((d) =>
      d.wp !== undefined ? `WP ${d.wp}` : `${d.year}`
    );
    const fastTrack = this.data.map((d) => d.fastTrack);
    const normal = this.data.map((d) => d.normal);
    const slow = this.data.map((d) => d.slow);

    this.chartOptions = {
      title: {
        text: this.isDrillDown
          ? "Gesetzgebungsgeschwindigkeit nach Jahr"
          : "Gesetzgebungsgeschwindigkeit über Wahlperioden",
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
        data: labels,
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
          cursor: this.isDrillDown ? 'default' : 'pointer',
        },
        {
          name: "Normal (31-180d)",
          type: "bar",
          stack: "total",
          data: normal,
          itemStyle: {
            color: "#91cc75",
          },
          cursor: this.isDrillDown ? 'default' : 'pointer',
        },
        {
          name: "Slow (>180d)",
          type: "bar",
          stack: "total",
          data: slow,
          itemStyle: {
            color: "#ee6666",
          },
          cursor: this.isDrillDown ? 'default' : 'pointer',
        },
      ],
    };

    // Add click event only when not in drill-down mode
    if (!this.isDrillDown) {
      (this.chartOptions as any).series.forEach((series: any) => {
        series.emphasis = {
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.5)'
          }
        };
      });
    }
  }
}