import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface CategoryData {
    category: string;
    count: number;
    percentage: number;
}

@Component({
    selector: 'app-category-card',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './category-card.component.html',
    styleUrl: './category-card.component.css',
})
export class CategoryCardComponent {
    @Input({ required: true }) category!: CategoryData;
    @Output() cardClick = new EventEmitter<string>();

    onClick() {
        this.cardClick.emit(this.category.category);
    }
}
