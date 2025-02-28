import { Injectable } from '@angular/core';
import { Translation, TranslocoService } from '@ngneat/transloco';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({
    providedIn: 'root'
})
export class TranslationService {
    constructor(private readonly translocoService: TranslocoService) {}

    /**
     * Translate a key synchronously
     */
    translate(component: string, key: string, params?: object): string {
        return this.translocoService.translate(`${component}.${key}`, params);
    }

    /**
     * Translate a key asynchronously
     */
    translateAsync(component: string, key: string, params?: object): Observable<string> {
        return this.translocoService.selectTranslate(`${component}.${key}`, params);
    }

    /**
     * Change current language
     */
    setLanguage(lang: string): void {
        this.translocoService.setActiveLang(lang);
    }

    /**
     * Get current language
     */
    getCurrentLang(): string {
        return this.translocoService.getActiveLang();
    }

    /**
     * Get available languages
     */
    getAvailableLanguages(): { id: string; label: string }[] {
        return this.translocoService.getAvailableLangs() as { id: string; label: string }[];
    }

    /**
     * Listen to language changes
     */
    onLangChange(): Observable<string> {
        return this.translocoService.langChanges$.pipe(
            map(lang => lang)
        );
    }

    /**
     * Translate multiple keys at once
     */
    translateMultiple(component: string, keys: string[]): Observable<Record<string, string>> {
        const keyMap = keys.reduce((acc, key) => ({
            ...acc,
            [key]: `${component}.${key}`
        }), {});
        return this.translocoService.selectTranslateObject(keyMap).pipe(
            map((translations: string[]) => {
                // Transform the array into a Record<string, string>
                return keys.reduce((acc, key, index) => ({
                    ...acc,
                    [key]: translations[index] || ''
                }), {} as Record<string, string>);
            })
        );
    }

    /**
     * Load translations for a specific language
     */
    loadTranslations(lang: string): Observable<Translation> {
        return this.translocoService.load(lang);
    }

    /**
     * Check if a translation exists
     */
    hasTranslation(component: string, key: string): boolean {
        const translation = this.translocoService.translate(`${component}.${key}`);
    return translation !== `${component}.${key}`;
    }

    /**
     * Get translation for a key with fallback
     */
    translateWithFallback(component: string, key: string, fallback: string, params?: object): string {
        const fullKey = `${component}.${key}`;
        const translation = this.translocoService.translate(fullKey, params);
        return translation === fullKey ? fallback : translation;
    }
}