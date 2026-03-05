import { Component, Input, OnChanges } from "@angular/core";
import { BaseChartComponent } from "./base-chart.component";
import type { EChartsOption } from "echarts";

interface TreemapData {
  name: string;
  value: number;
  children?: TreemapData[];
}

@Component({
  selector: "app-treemap-chart",
  standalone: true,
  imports: [BaseChartComponent],
  template: `
    <app-base-chart [options]="chartOptions" [height]="height">
    </app-base-chart>
  `,
})
export class TreemapChartComponent implements OnChanges {
  @Input() data!: TreemapData[];
  @Input() height: number = 500;

  chartOptions: EChartsOption = {};

  ngOnChanges(): void {
    this.updateChart();
  }

  private updateChart(): void {
    this.chartOptions = {
      title: {
        text: "Vorgangstypen Verteilung",
        left: "center",
        textStyle: {
          fontSize: 18,
          fontWeight: "bold",
        },
      },
      tooltip: {
        formatter: (info: any) => {
          const value = info.value;
          const name = info.name;
          const percent = ((value / this.getTotalValue()) * 100).toFixed(2);
          return `
            <strong>${name}</strong><br/>
            Anzahl: ${value.toLocaleString()}<br/>
            Anteil: ${percent}%
          `;
        },
      },
      series: [
        {
          type: "treemap",
          data: this.data,
          roam: false,
          nodeClick: "link",
          breadcrumb: {
            show: true,
          },
          label: {
            show: true,
            formatter: "{b}\n{c}",
            fontSize: 12,
          },
          upperLabel: {
            show: true,
            height: 30,
            color: "#fff",
          },
          itemStyle: {
            borderColor: "#fff",
            borderWidth: 2,
            gapWidth: 2,
          },
          levels: [
            {
              itemStyle: {
                borderColor: "#777",
                borderWidth: 0,
                gapWidth: 1,
              },
              upperLabel: {
                show: false,
              },
            },
            {
              itemStyle: {
                borderColor: "#555",
                borderWidth: 5,
                gapWidth: 1,
              },
              emphasis: {
                itemStyle: {
                  borderColor: "#ddd",
                },
              },
            },
            {
              colorSaturation: [0.35, 0.5],
              itemStyle: {
                borderWidth: 5,
                gapWidth: 1,
                borderColorSaturation: 0.6,
              },
            },
          ],
        },
      ],
    };
  }

  private getTotalValue(): number {
    return this.data.reduce((sum, item) => sum + item.value, 0);
  }
}