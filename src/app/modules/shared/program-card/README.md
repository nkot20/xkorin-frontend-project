# Program Card Component

A reusable Angular component for displaying program information in a card format.

## Features

- **Configurable display options**: Show/hide different sections (status, description, coordinator, etc.)
- **Flexible actions**: Configure which action buttons to display
- **Custom actions**: Support for custom action buttons
- **Responsive design**: Adapts to different screen sizes
- **Accessibility**: Proper focus states and ARIA labels
- **Consistent styling**: Matches the application's design system
- **Event-driven**: Emits events for parent components to handle business logic

## Usage

### Basic Usage

```html
<app-program-card [program]="programData" (viewDetails)="onViewDetails($event)"></app-program-card>
```

### Advanced Configuration

```html
<app-program-card
  [program]="programData"
  [actions]="cardActions"
  [showStatus]="true"
  [showDescription]="true"
  [showCoordinator]="true"
  [showParticipants]="true"
  [showFinancing]="true"
  [showEndDate]="false"
  [cardClass]="'custom-card-class'"
  (viewDetails)="onViewDetails($event)"
  (edit)="onEdit($event)"
  (delete)="onDelete($event)"
  (apply)="onApply($event)"
  (customAction)="onCustomAction($event)"
></app-program-card>
```

## Inputs

### program (required)

Type: `ProgramCardData`
The program data to display.

### actions

Type: `ProgramCardActions`
Configuration for action buttons.

```typescript
interface ProgramCardActions {
  showViewDetails?: boolean;
  showEdit?: boolean;
  showDelete?: boolean;
  showApply?: boolean;
  customActions?: Array<{
    label: string;
    icon: string;
    color: string;
    action: string;
  }>;
}
```

### Display Options

- `showStatus`: boolean - Show/hide status badge
- `showDescription`: boolean - Show/hide description
- `showCoordinator`: boolean - Show/hide coordinator info
- `showParticipants`: boolean - Show/hide participants count
- `showFinancing`: boolean - Show/hide financing amount
- `showEndDate`: boolean - Show/hide end date
- `cardClass`: string - Additional CSS classes

## Outputs

- `viewDetails`: Emits program ID when view details is clicked
- `edit`: Emits program ID when edit is clicked
- `delete`: Emits program ID when delete is clicked
- `apply`: Emits program ID when apply is clicked
- `customAction`: Emits action and program ID for custom actions

**Important**: This component only emits events. The parent component must handle all business logic and navigation.

## Component Responsibilities

### Program Card Component (Reusable)

- ✅ Display program information
- ✅ Handle UI interactions (clicks, hovers)
- ✅ Emit events to parent
- ✅ Apply styling and responsive design
- ❌ Handle business logic
- ❌ Navigate to other pages
- ❌ Make API calls
- ❌ Manage application state

### Parent Component (Business Logic)

- ✅ Handle all business logic
- ✅ Navigate to other pages
- ✅ Make API calls
- ✅ Manage application state
- ✅ Define what actions are available
- ❌ Handle UI styling details

## Data Interface

```typescript
interface ProgramCardData {
  _id: string;
  name: string;
  acronym: string;
  description?: string;
  logoProgram?: string;
  status: string;
  numberOfParticipants: number;
  amount: number;
  coordinatorName: string;
  endDate?: string;
  activitySector?: string;
}
```

## Examples

### Institution Program List

```typescript
// Configuration
programCardActions: ProgramCardActions = {
  showViewDetails: true,
  showEdit: true,
  showDelete: false,
  showApply: false,
};

// Event handlers in parent component
onProgramViewDetails(programId: string): void {
  this.router.navigate(['/programs/details', programId]);
}

onProgramEdit(programId: string): void {
  this.router.navigate(['/programs/edit', programId]);
}
```

### SME Program List

```typescript
// Configuration
programCardActions: ProgramCardActions = {
  showViewDetails: true,
  showEdit: false,
  showDelete: false,
  showApply: true,
};

// Event handlers in parent component
onProgramViewDetails(programId: string): void {
  this.router.navigate(['program/detail', programId]);
}

onProgramApply(programId: string): void {
  const program = this.allPrograms.find(p => p._id === programId);
  if (program) {
    this.openApplicationModal(program);
  }
}
```

### Admin Dashboard with Custom Actions

```typescript
// Configuration
programCardActions: ProgramCardActions = {
  showViewDetails: true,
  showEdit: true,
  showDelete: true,
  showApply: false,
  customActions: [
    { label: 'Duplicate', icon: 'content_copy', color: '#6B7280', action: 'duplicate' },
    { label: 'Archive', icon: 'archive', color: '#F59E0B', action: 'archive' },
  ],
};

// Event handlers in parent component
onProgramCustomAction(event: { action: string; programId: string }): void {
  switch (event.action) {
    case 'duplicate':
      this.duplicateProgram(event.programId);
      break;
    case 'archive':
      this.archiveProgram(event.programId);
      break;
  }
}
```

## Styling

The component uses Tailwind CSS classes and includes hover effects and transitions. You can override styles by providing additional classes through the `cardClass` input.

## Accessibility

- Proper focus states for keyboard navigation
- ARIA labels for screen readers
- Semantic HTML structure
- Color contrast compliance
