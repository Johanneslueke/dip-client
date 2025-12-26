
import { CommonModule } from '@angular/common';
import { OnInit, OnDestroy, ChangeDetectorRef, Component, inject, ViewChild } from '@angular/core';
import { Subject, takeUntil } from 'rxjs';
import { AktivitaetenStats } from '../models/aktivitaeten-stats.model';
import { DipDataService } from '../services/dip-data.service';
import { CategoryCardComponent } from '../components/category-card.component';
import { AktivitaetenModalComponent } from '../components/modals/aktivitaeten-modal.component';

@Component({
  selector: 'app-aktivitaeten-page',
  standalone: true,
  imports: [CommonModule, CategoryCardComponent, AktivitaetenModalComponent],
  templateUrl: './aktivitaeten.page.html',
  styleUrl: './aktivitaeten.page.css',
})
export default class AktivitaetenPageComponent implements OnInit, OnDestroy {
  private cdr = inject(ChangeDetectorRef);
  private dipDataService = inject(DipDataService);
  private destroy$ = new Subject<void>();

  @ViewChild(AktivitaetenModalComponent) modal!: AktivitaetenModalComponent;

  stats: AktivitaetenStats | null = null;
  loading = true;
  error: string | null = null;

  ngOnInit() {
    this.loadData();
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  openCategoryModal(category: string) {
    this.modal.onOpen(category);
  }

  private loadData() {
    this.loading = true;
    this.error = null;

    this.dipDataService.getAktivitaeten()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (data) => {
          this.stats = data;
          this.loading = false;
          this.cdr.markForCheck();
        },
        error: (err) => {
          console.error('Error loading data:', err);
          this.error = 'Fehler beim Laden der Aktivitätsdaten.';
          this.loading = false;
          this.cdr.markForCheck();
        }
      });
  }
}
