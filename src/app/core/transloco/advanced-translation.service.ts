import { Injectable } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { Observable, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class AdvancedTranslationService {
    constructor(private translocoService: TranslocoService) {}

    // Méthode pour traduire un texte directement dans le template
    static translate(key: string): string {
        return `<span [translate]="${key}"></span>`;
    }

    // Méthode pour traduire avec des paramètres
    static translateWithParams(key: string, params: object): string {
        return `<span [translate]="${key}" [translateParams]="${JSON.stringify(params)}"></span>`;
    }

    // Méthode pour mettre à jour automatiquement les traductions
    watchComponentChanges(componentName: string): void {
        const observer = new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
                if (mutation.type === 'childList') {
                    this.updateTranslations(componentName);
                }
            });
        });

        observer.observe(document.body, {
            childList: true,
            subtree: true
        });
    }

    // Méthode pour mettre à jour les traductions
    private updateTranslations(componentName: string): void {
        const elements = document.querySelectorAll(`[data-translate]`);
        elements.forEach((element) => {
            const key = element.getAttribute('data-translate');
            this.translocoService.selectTranslate(`${componentName}.${key}`).subscribe(
                (translation) => {
                    element.textContent = translation;
                }
            );
        });
    }
}