# Pagination Component

A reusable pagination component for Angular applications that provides navigation controls and information display.

## Features

- ✅ **Responsive Design**: Works on desktop and mobile devices
- ✅ **Customizable**: Configurable number of visible pages, items per page
- ✅ **Accessible**: ARIA labels and keyboard navigation support
- ✅ **Event-driven**: Emits events for page changes and items per page changes
- ✅ **TypeScript Support**: Fully typed interfaces and events
- ✅ **Styling**: Modern design with hover effects and active states

## Usage

### Basic Usage

```html
<app-pagination
  [data]="paginationData"
  (pageChange)="onPageChange($event)"
  (itemsPerPageChange)="onItemsPerPageChange($event)"
></app-pagination>
```

### Component Inputs

| Input  | Type             | Required | Default | Description                     |
| ------ | ---------------- | -------- | ------- | ------------------------------- |
| `data` | `PaginationData` | ✅       | -       | Pagination configuration object |

### PaginationData Interface

```typescript
interface PaginationData {
  currentPage: number; // Current active page (1-based)
  totalPages: number; // Total number of pages
  totalItems: number; // Total number of items
  itemsPerPage: number; // Number of items per page
  showInfo?: boolean; // Show pagination info (default: true)
  maxVisiblePages?: number; // Max visible page numbers (default: 5)
  itemsPerPageOptions?: number[]; // Custom options for items per page (default: [6, 10, 20, 50])
}
```

### Component Outputs

| Output               | Type                            | Description                         |
| -------------------- | ------------------------------- | ----------------------------------- |
| `pageChange`         | `EventEmitter<PaginationEvent>` | Emitted when page changes           |
| `itemsPerPageChange` | `EventEmitter<PaginationEvent>` | Emitted when items per page changes |

### PaginationEvent Interface

```typescript
interface PaginationEvent {
  page: number; // New page number
  itemsPerPage?: number; // New items per page (if changed)
}
```

## Examples

### Basic Implementation

```typescript
// Component TypeScript
export class MyComponent {
  paginationData: PaginationData = {
    currentPage: 1,
    totalPages: 10,
    totalItems: 100,
    itemsPerPage: 6,
    showInfo: true,
    maxVisiblePages: 5,
  };

  onPageChange(event: PaginationEvent): void {
    this.paginationData.currentPage = event.page;
    // Update your data source
    this.loadData();
  }

  onItemsPerPageChange(event: PaginationEvent): void {
    this.paginationData.itemsPerPage = event.itemsPerPage!;
    this.paginationData.currentPage = 1; // Reset to first page
    // Update your data source
    this.loadData();
  }

  private loadData(): void {
    // Your data loading logic here
  }
}
```

### Advanced Configuration

```typescript
// Custom configuration
paginationData: PaginationData = {
  currentPage: 3,
  totalPages: 25,
  totalItems: 500,
  itemsPerPage: 20,
  showInfo: true,
  maxVisiblePages: 7, // Show more page numbers
};
```

### Without Items Per Page Selector

```typescript
// Hide items per page selector by not including itemsPerPage
paginationData: PaginationData = {
  currentPage: 1,
  totalPages: 5,
  totalItems: 50,
  showInfo: true,
};

// With custom items per page options (example for project list)
paginationData: PaginationData = {
  currentPage: 1,
  totalPages: 5,
  totalItems: 50,
  itemsPerPage: 5,
  showInfo: true,
  itemsPerPageOptions: [5, 10, 20, 50], // Custom options starting with 5
};
```

## Styling

The component uses Tailwind CSS utility classes directly in the template. All styles are responsive and can be customized by modifying the classes in the HTML template:

```html
<!-- Example of customizing button colors -->
<button class="px-3 py-2 rounded-lg border bg-blue-500 text-white hover:bg-blue-600">
  Custom Button
</button>
```

### Responsive Design

The component automatically adapts to different screen sizes:

- **Mobile**: Smaller buttons (32px), stacked layout
- **Desktop**: Larger buttons (40px), horizontal layout
- **Tablet**: Adaptive layout based on screen size

## Accessibility

- **ARIA Labels**: Proper labeling for screen readers
- **Keyboard Navigation**: Full keyboard support
- **Focus Management**: Clear focus indicators
- **Semantic HTML**: Proper button and navigation elements

## Responsive Behavior

- **Mobile**: Stacks vertically, smaller buttons
- **Desktop**: Horizontal layout with full controls
- **Tablet**: Adaptive layout based on screen size

## Browser Support

- Chrome 60+
- Firefox 60+
- Safari 12+
- Edge 79+

## Dependencies

- Angular 15+
- Angular Material Icons
- Tailwind CSS (for styling)
