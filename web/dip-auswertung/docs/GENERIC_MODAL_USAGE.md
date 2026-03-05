# Generic Modal Usage Guide

## Overview

The `GenericModalComponent` provides a reusable modal shell with consistent styling and behavior. Use it for all entity modals (Drucksachen, Personen, Aktivitäten, etc.)

## Basic Usage

### 1. Import the Generic Modal

```typescript
import { GenericModalComponent } from "./modals/generic-modal.component";

@Component({
  // ...
  imports: [CommonModule, GenericModalComponent /* other components */],
})
export class YourModalComponent {
  // ...
}
```

### 2. Use in Template

```html
<app-generic-modal [show]="show" [title]="modalTitle" [loading]="isLoading" (close)="onClose()">
  <!-- Your custom content here -->
  <div>
    <p>Any HTML, components, or content you need</p>
  </div>
</app-generic-modal>
```

## Example: Drucksachen Modal

```typescript
// drucksachen-modal.component.ts
import { Component } from "@angular/core";
import { GenericModalComponent } from "./modals/generic-modal.component";

@Component({
  selector: "app-drucksachen-modal",
  standalone: true,
  imports: [GenericModalComponent],
  template: `
    <app-generic-modal [show]="show" [title]="'Drucksachen: ' + selectedTyp" [loading]="loading" (close)="close.emit()">
      <!-- Filters -->
      <app-list-filters ...></app-list-filters>

      <!-- List -->
      <div class="drucksachen-list">
        @for (ds of drucksachenList; track ds.id) {
        <div class="drucksache-item">{{ ds.titel }}</div>
        }
      </div>
    </app-generic-modal>
  `,
})
export class DrucksachenModalComponent {
  @Input() show = false;
  @Input() selectedTyp = "";
  @Output() close = new EventEmitter<void>();
  // ...
}
```

## Features

### Inputs

- `show` (boolean): Controls visibility
- `title` (string): Modal header title
- `loading` (boolean): Shows loading overlay when true

### Outputs

- `close`: Emitted when modal is closed (via backdrop click or close button)

### Styling

- Modal overlay handles backdrop (50% black)
- Modal container: max-width 1200px, max-height 90vh
- Responsive padding and scrolling
- Close button in header with hover effects
- Loading spinner overlay when `loading=true`

## Benefits

1. **Consistency**: All modals have the same look and behavior
2. **Maintainability**: Update modal styling in one place
3. **Reusability**: Drop-in solution for new entity modals
4. **Flexibility**: Content projection allows any custom content
5. **Clean Code**: Separates modal shell from business logic

## Migration from Old Modal

**Before:**

```html
<div class="modal-overlay" (click)="onClose()">
  <div class="modal-content" (click)="$event.stopPropagation()">
    <div class="modal-header">
      <h2>{{ title }}</h2>
      <button (click)="onClose()">✕</button>
    </div>
    <div class="modal-body">
      <!-- content -->
    </div>
  </div>
</div>
```

**After:**

```html
<app-generic-modal [show]="show" [title]="title" (close)="onClose()">
  <!-- content -->
</app-generic-modal>
```

## Related Components

- **ListFiltersComponent**: Reusable filter controls (can be customized per entity)
- **VorgangDetailsComponent**: Example of entity-specific details component
- **TypeCardComponent**: Reusable card for statistics display
