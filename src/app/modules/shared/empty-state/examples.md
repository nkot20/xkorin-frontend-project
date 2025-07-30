# Exemples pratiques d'utilisation d'EmptyStateComponent

## 1. Liste de projets vide (cas actuel)

```typescript
// project-list.component.ts
emptyStateConfig = {
    title: "Create Your First Project",
    description: "Start managing your projects and tracking their progress. Create your first project to get started.",
    illustration: "assets/images/illustration/empty-state-illustration 1.svg",
    illustrationAlt: "Empty state illustration",
    button: {
        text: "Create a project",
        icon: "add",
        cssClass: "bg-green-600 hover:bg-green-700",
        enabled: true,
    },
};
```

```html
<!-- project-list.component.html -->
<app-empty-state *ngIf="!loading && isEmpty && !applyFilter" [title]="emptyStateConfig.title" [description]="emptyStateConfig.description" [illustration]="emptyStateConfig.illustration" [illustrationAlt]="emptyStateConfig.illustrationAlt" [button]="emptyStateConfig.button" (buttonClick)="onEmptyStateButtonClick()"></app-empty-state>
```

## 2. Liste d'utilisateurs vide

```typescript
// user-list.component.ts
userEmptyState = {
    title: "Aucun utilisateur",
    description: "Vous n'avez pas encore ajouté d'utilisateurs à votre équipe.",
    illustration: "assets/images/illustration/no-users.svg",
    illustrationAlt: "Aucun utilisateur",
    button: {
        text: "Inviter un utilisateur",
        icon: "person_add",
        cssClass: "bg-blue-600 hover:bg-blue-700",
    },
};
```

## 3. Résultats de recherche vides

```typescript
// search-results.component.ts
searchEmptyState = {
    title: "Aucun résultat trouvé",
    description: "Essayez de modifier vos critères de recherche pour obtenir plus de résultats.",
    illustration: "assets/images/illustration/no-search-results.svg",
    illustrationAlt: "Aucun résultat de recherche",
    // Pas de bouton pour les résultats de recherche
};
```

```html
<app-empty-state *ngIf="searchResults.length === 0 && searchTerm" [title]="searchEmptyState.title" [description]="searchEmptyState.description" [illustration]="searchEmptyState.illustration" [illustrationAlt]="searchEmptyState.illustrationAlt"></app-empty-state>
```

## 4. Liste de notifications vide

```typescript
// notifications.component.ts
notificationsEmptyState = {
    title: "Aucune notification",
    description: "Vous êtes à jour ! Aucune nouvelle notification à afficher.",
    illustration: "assets/images/illustration/no-notifications.svg",
    illustrationAlt: "Aucune notification",
    button: {
        text: "Actualiser",
        icon: "refresh",
        cssClass: "bg-gray-600 hover:bg-gray-700",
    },
};
```

## 5. Panier d'achat vide

```typescript
// shopping-cart.component.ts
cartEmptyState = {
    title: 'Votre panier est vide',
    description: 'Découvrez nos produits et ajoutez-les à votre panier.',
    illustration: 'assets/images/illustration/empty-cart.svg',
    illustrationAlt: 'Panier vide',
    button: {
        text: 'Continuer les achats',
        icon: 'shopping_bag',
        cssClass: 'bg-orange-600 hover:bg-orange-700'
    }
};

onEmptyCartButtonClick(): void {
    this.router.navigate(['/products']);
}
```

## 6. Liste de tâches terminées

```typescript
// tasks.component.ts
completedTasksEmptyState = {
    title: "Aucune tâche terminée",
    description: "Terminez vos tâches pour les voir apparaître ici.",
    illustration: "assets/images/illustration/no-completed-tasks.svg",
    illustrationAlt: "Aucune tâche terminée",
    button: {
        text: "Voir toutes les tâches",
        icon: "list",
        cssClass: "bg-purple-600 hover:bg-purple-700",
    },
};
```

## 7. État d'erreur de connexion

```typescript
// connection-error.component.ts
connectionErrorState = {
    title: 'Problème de connexion',
    description: 'Vérifiez votre connexion internet et réessayez.',
    illustration: 'assets/images/illustration/connection-error.svg',
    illustrationAlt: 'Erreur de connexion',
    button: {
        text: 'Réessayer',
        icon: 'refresh',
        cssClass: 'bg-red-600 hover:bg-red-700'
    }
};

onRetryConnection(): void {
    this.networkService.retry();
}
```

## 8. État vide avec feature flag

```typescript
// feature-controlled-list.component.ts
export class FeatureControlledListComponent {
    get canCreateItems(): boolean {
        return this.featureFlagsService.isEnabled("CREATE_ITEMS");
    }

    get emptyStateButton(): EmptyStateButton | undefined {
        return this.canCreateItems
            ? {
                  text: "Créer un élément",
                  icon: "add",
                  cssClass: "bg-green-600 hover:bg-green-700",
                  enabled: true,
              }
            : undefined;
    }

    emptyStateConfig = {
        title: "Liste vide",
        description: "Il n'y a actuellement aucun élément à afficher.",
        illustration: "assets/images/illustration/empty-list.svg",
        illustrationAlt: "Liste vide",
    };
}
```

```html
<app-empty-state *ngIf="items.length === 0" [title]="emptyStateConfig.title" [description]="emptyStateConfig.description" [illustration]="emptyStateConfig.illustration" [illustrationAlt]="emptyStateConfig.illustrationAlt" [button]="emptyStateButton" (buttonClick)="createNewItem()"></app-empty-state>
```

## 9. État vide conditionnel avec styles personnalisés

```typescript
// custom-styled-empty.component.ts
customEmptyState = {
    title: "Mode sombre activé",
    description: "L'interface s'adapte à vos préférences.",
    illustration: "assets/images/illustration/dark-mode.svg",
    illustrationAlt: "Mode sombre",
    button: {
        text: "Personnaliser",
        icon: "palette",
        cssClass: "bg-indigo-600 hover:bg-indigo-700 border-2 border-indigo-300",
    },
};
```

```html
<app-empty-state [title]="customEmptyState.title" [description]="customEmptyState.description" [illustration]="customEmptyState.illustration" [button]="customEmptyState.button" containerClass="bg-gray-900 text-white rounded-xl" (buttonClick)="openCustomization()"></app-empty-state>
```

## 10. État vide minimal (sans illustration)

```typescript
// minimal-empty.component.ts
minimalEmptyState = {
    title: "Filtre trop restrictif",
    description: "Aucun élément ne correspond à vos critères actuels.",
    showIllustration: false,
};
```

```html
<app-empty-state *ngIf="filteredItems.length === 0 && hasActiveFilters" [title]="minimalEmptyState.title" [description]="minimalEmptyState.description" [showIllustration]="false"></app-empty-state>
```

## Conseils d'utilisation

1. **Illustrations cohérentes** : Utilisez un style d'illustration cohérent dans toute l'application
2. **Messages contextuels** : Adaptez le titre et la description au contexte spécifique
3. **Actions appropriées** : Proposez des actions logiques selon le contexte (créer, chercher, actualiser, etc.)
4. **Feature flags** : Respectez les permissions et feature flags pour les boutons d'action
5. **Responsive** : Le composant est déjà responsive, mais testez sur différentes tailles d'écran
6. **Accessibilité** : Utilisez des textes alternatifs appropriés pour les illustrations
