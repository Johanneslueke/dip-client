import { Component, Input, OnChanges } from "@angular/core";
import { BaseChartComponent } from "./base-chart.component";
import type { EChartsOption } from "echarts";

interface SankeyLink {
  source: string;
  target: string;
  value: number;
}

@Component({
  selector: "app-sankey-chart",
  standalone: true,
  imports: [BaseChartComponent],
  template: `
    <app-base-chart [options]="chartOptions" [height]="height">
    </app-base-chart>
  `,
})
export class SankeyChartComponent implements OnChanges {
  @Input() links!: SankeyLink[];
  @Input() height: number = 600;

  chartOptions: EChartsOption = {};

  ngOnChanges(): void {
    this.updateChart();
  }

  private updateChart(): void {
    // Extract unique nodes from links
    const nodeSet = new Set<string>();
    this.links.forEach((link) => {
      nodeSet.add(link.source);
      nodeSet.add(link.target);
    });

    const nodes = Array.from(nodeSet).map((name) => ({ name }));

    this.chartOptions = {
      title: {
        text: "Gesetzgebungsprozess Flow",
        left: "center",
      },
      tooltip: {
        trigger: "item",
        triggerOn: "mousemove",
        formatter: (params: any) => {
          if (params.dataType === "edge") {
            return `
              ${params.data.source} → ${params.data.target}<br/>
              <strong>${params.value.toLocaleString()}</strong> Vorgänge
            `;
          }
          return params.name;
        },
      },
      series: [
        {
          type: "sankey",
          data: nodes,
          links: this.links,
          emphasis: {
            focus: "adjacency",
          },
          lineStyle: {
            color: "gradient",
            curveness: 0.5,
          },
          label: {
            fontSize: 12,
          },
        },
      ],
    };
  }
}