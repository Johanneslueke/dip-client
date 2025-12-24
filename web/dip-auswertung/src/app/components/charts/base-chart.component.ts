import {
  Component,
  ElementRef,
  Input,
  OnInit,
  OnDestroy,
  ViewChild,
  afterNextRender,
} from "@angular/core";
import * as echarts from "echarts";
import type { EChartsOption } from "echarts";

@Component({
  selector: "app-base-chart",
  standalone: true,
  template: `
    <div #chartContainer [style.width.%]="100" [style.height.px]="height"></div>
  `,
})
export class BaseChartComponent implements OnInit, OnDestroy {
  @ViewChild("chartContainer", { static: true })
  chartContainer!: ElementRef<HTMLDivElement>;

  @Input() options!: EChartsOption;
  @Input() height: number = 400;
  @Input() theme?: string;

  private chart?: echarts.ECharts;
  private resizeObserver?: ResizeObserver;

  constructor() {
    // Ensure chart only initializes in browser
    afterNextRender(() => {
      this.initChart();
    });
  }

  ngOnInit(): void {}

  private initChart(): void {
    if (this.chartContainer?.nativeElement) {
      this.chart = echarts.init(this.chartContainer.nativeElement, this.theme);

      this.chart.setOption(this.options);

      // Responsive resizing
      this.resizeObserver = new ResizeObserver(() => {
        this.chart?.resize();
      });
      this.resizeObserver.observe(this.chartContainer.nativeElement);
    }
  }

  updateOptions(options: EChartsOption): void {
    this.chart?.setOption(options, { notMerge: false });
  }

  ngOnDestroy(): void {
    this.resizeObserver?.disconnect();
    this.chart?.dispose();
  }
}