import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface Initiator {
    initiator: string;
    count: number;
    enacted: number;
    successRate: number;
}

@Component({
    selector: 'app-initiator-card',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './initiator-card.component.html',
    styleUrl: './initiator-card.component.css',
})
export class InitiatorCardComponent {
    @Input() initiator!: Initiator;
    @Output() cardClick = new EventEmitter<string>();

    onClick() {
        this.cardClick.emit(this.initiator.initiator);
    }
}
