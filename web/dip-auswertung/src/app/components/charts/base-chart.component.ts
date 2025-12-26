import {
  Component,
  ElementRef,
  Input,
  Output,
  EventEmitter,
  OnInit,
  OnDestroy,
  OnChanges,
  SimpleChanges,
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
export class BaseChartComponent implements OnInit, OnChanges, OnDestroy {
  @ViewChild("chartContainer", { static: true })
  chartContainer!: ElementRef<HTMLDivElement>;

  @Input() options!: EChartsOption;
  @Input() height: number = 400;
  @Input() theme?: string;

  @Output() chartClick = new EventEmitter<any>();

  private chart?: echarts.ECharts;
  private resizeObserver?: ResizeObserver;

  constructor() {
    // Ensure chart only initializes in browser
    afterNextRender(() => {
      this.initChart();
    });
  }

  ngOnInit(): void {}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['options'] && !changes['options'].firstChange && this.chart) {
      this.chart.setOption(this.options, { notMerge: true });
    }
  }

  private initChart(): void {
    if (this.chartContainer?.nativeElement) {
      this.chart = echarts.init(this.chartContainer.nativeElement, this.theme);

      this.chart.setOption(this.options);

      // Add click event listener
      this.chart.on('click', (params: any) => {
        this.chartClick.emit(params);
      });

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