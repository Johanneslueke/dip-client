import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Aktivitaet } from '../models/aktivitaet.model';

@Component({
    selector: 'app-aktivitaet-list-item',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './aktivitaet-list-item.component.html',
    styleUrl: './aktivitaet-list-item.component.css',
})
export class AktivitaetListItemComponent {
    @Input() aktivitaet!: Aktivitaet;
    @Output() itemClick = new EventEmitter<string>();

    onClick() {
        this.itemClick.emit(this.aktivitaet.id);
    }
}
