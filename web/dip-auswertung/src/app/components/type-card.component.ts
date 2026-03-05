import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface VorgangsType {
    typ: string;
    count: number;
    percentage: number;
    category?: string;
}

@Component({
    selector: 'app-type-card',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './type-card.component.html',
    styleUrl: './type-card.component.css',
})
export class TypeCardComponent {
    @Input() type!: VorgangsType;
    @Input() rank!: number;
    @Input() highlight = false;

    @Output() cardClick = new EventEmitter<string>();

    onClick() {
        this.cardClick.emit(this.type.typ);
    }
}
