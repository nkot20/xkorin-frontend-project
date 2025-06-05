import {
    Directive,
    Input,
    TemplateRef,
    ViewContainerRef,
    OnInit,
    OnDestroy,
} from '@angular/core';
import { Subject, takeUntil } from 'rxjs';
import { FeatureFlagsService } from './feature-flags.service';

@Directive({
    selector: '[appIfFeature]',
    standalone: true,
})
export class FeatureFlagsDirective implements OnInit, OnDestroy {
    private destroy$ = new Subject<void>();
    private flagName: string = '';
    private hasView = false;

    @Input() set appIfFeature(flagName: string) {
        this.flagName = flagName;
        this.updateView();
    }

    constructor(
        private templateRef: TemplateRef<any>,
        private viewContainer: ViewContainerRef,
        private featureFlagsService: FeatureFlagsService
    ) {}

    ngOnInit(): void {
        // Écouter les changements du flag
        this.featureFlagsService
            .isEnabled$(this.flagName)
            .pipe(takeUntil(this.destroy$))
            .subscribe(() => {
                this.updateView();
            });
    }

    ngOnDestroy(): void {
        this.destroy$.next();
        this.destroy$.complete();
    }

    private updateView(): void {
        const isEnabled = this.featureFlagsService.isEnabled(this.flagName);

        if (isEnabled && !this.hasView) {
            // Afficher la vue si le flag est activé et qu'elle n'est pas déjà affichée
            this.viewContainer.createEmbeddedView(this.templateRef);
            this.hasView = true;
        } else if (!isEnabled && this.hasView) {
            // Masquer la vue si le flag est désactivé et qu'elle est affichée
            this.viewContainer.clear();
            this.hasView = false;
        }
    }
}
