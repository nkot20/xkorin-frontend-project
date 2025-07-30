# EmptyStateComponent

Un composant réutilisable pour afficher des états vides dans l'application.

## Usage

```typescript
import { EmptyStateComponent, EmptyStateButton } from "app/modules/shared/empty-state";

// Dans votre component
export class MyComponent {
    // Configuration de l'état vide
    emptyStateConfig = {
        title: "Aucun élément trouvé",
        description: "Il n'y a actuellement aucun élément à afficher.",
        illustration: "assets/images/illustration/empty-state.svg",
        illustrationAlt: "Illustration état vide",
        button: {
            text: "Ajouter un élément",
            icon: "add",
            cssClass: "bg-blue-600 hover:bg-blue-700",
            enabled: true,
        } as EmptyStateButton,
    };

    onEmptyStateButtonClick(): void {
        // Logique à exécuter lors du clic sur le bouton
    }
}
```

```html
<!-- Dans votre template -->
<app-empty-state *ngIf="items.length === 0" [title]="emptyStateConfig.title" [description]="emptyStateConfig.description" [illustration]="emptyStateConfig.illustration" [illustrationAlt]="emptyStateConfig.illustrationAlt" [button]="emptyStateConfig.button" (buttonClick)="onEmptyStateButtonClick()"></app-empty-state>
```

## Propriétés d'entrée (Inputs)

| Propriété          | Type             | Défaut                                                      | Description                                  |
| ------------------ | ---------------- | ----------------------------------------------------------- | -------------------------------------------- |
| `title`            | string           | 'No items found'                                            | Titre principal affiché                      |
| `description`      | string           | 'There are no items to display at the moment.'              | Description sous le titre                    |
| `illustration`     | string           | 'assets/images/illustration/empty-state-illustration 1.svg' | Chemin vers l'illustration                   |
| `illustrationAlt`  | string           | 'Empty state illustration'                                  | Texte alternatif pour l'illustration         |
| `button`           | EmptyStateButton | undefined                                                   | Configuration du bouton d'action             |
| `showIllustration` | boolean          | true                                                        | Afficher ou masquer l'illustration           |
| `containerClass`   | string           | ''                                                          | Classes CSS personnalisées pour le conteneur |

## Interface EmptyStateButton

```typescript
interface EmptyStateButton {
    text: string; // Texte du bouton
    icon?: string; // Nom de l'icône Material (optionnel)
    cssClass?: string; // Classes CSS personnalisées (optionnel)
    enabled?: boolean; // Activer/désactiver le bouton (optionnel, défaut: true)
}
```

## Événements (Outputs)

| Événement     | Type               | Description                              |
| ------------- | ------------------ | ---------------------------------------- |
| `buttonClick` | EventEmitter<void> | Émis lors du clic sur le bouton d'action |

## Exemples d'utilisation

### État vide simple sans bouton

```html
<app-empty-state title="Aucun projet" description="Vous n'avez pas encore créé de projet." illustration="assets/images/no-projects.svg"></app-empty-state>
```

### État vide avec bouton personnalisé

```html
<app-empty-state
    title="Liste vide"
    description="Commencez par ajouter votre premier élément."
    [button]="{
        text: 'Commencer',
        icon: 'play_arrow',
        cssClass: 'bg-green-600 hover:bg-green-700'
    }"
    (buttonClick)="startAction()"
></app-empty-state>
```

### État vide sans illustration

```html
<app-empty-state title="Recherche sans résultat" description="Aucun résultat trouvé pour votre recherche." [showIllustration]="false"></app-empty-state>
```

## Styles

Le composant utilise principalement des classes Tailwind CSS. Vous pouvez personnaliser l'apparence en :

1. Utilisant la propriété `containerClass` pour des styles globaux
2. Utilisant la propriété `cssClass` dans `EmptyStateButton` pour le bouton
3. Modifiant le fichier `empty-state.component.scss` pour des styles globaux

## Notes

-   Le composant est standalone et peut être importé directement
-   Compatible avec Angular Material Icons
-   Responsive design intégré
-   Support pour les feature flags via la condition sur le bouton
