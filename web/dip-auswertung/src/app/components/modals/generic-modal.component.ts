import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
    selector: 'app-generic-modal',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './generic-modal.component.html',
    styleUrl: './generic-modal.component.css',
})
export class GenericModalComponent {
    @Input() show = false;
    @Input() title = '';
    @Input() loading = false;
    @Output() close = new EventEmitter<void>();

    onBackdropClick() {
        this.close.emit();
    }

    onModalClick(event: Event) {
        event.stopPropagation();
    }
}
