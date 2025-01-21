import {
    Component,
    OnInit,
    ViewEncapsulation,
    HostListener,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { NgClass } from '@angular/common';
import { ImprintsComponent } from '../imprints/imprints.component';
import { ServicesComponent } from '../services/services.component';
import { ImpactsComponent } from '../impacts/impacts.component';
import { ProfileComponent } from '../profile/profile.component';
import { TestimonialComponent } from '../testimonial/testimonial.component';
import { GalleryComponent } from '../gallery/gallery.component';
import { BlogsComponent } from '../blogs/blogs.component';
import { PricingComponent } from '../pricing/pricing.component';

@Component({
    selector: 'landing-home',
    templateUrl: './home.component.html',
    styleUrls: ['./home.component.scss'],
    encapsulation: ViewEncapsulation.None,
    standalone: true,
    imports: [
        MatButtonModule,
        RouterLink,
        MatIconModule,
        NgClass,
        ImprintsComponent,
        ServicesComponent,
        ImpactsComponent,
        ProfileComponent,
        TestimonialComponent,
        GalleryComponent,
        BlogsComponent,
        PricingComponent,
    ],
})
export class LandingHomeComponent implements OnInit {
    isMenuOpen = false;
    activeSection = '';
    private readonly sectionIds = [
        'home',
        'about',
        'services',
        'profile',
        'pricing',
        'contact',
    ];

    constructor() {}

    ngOnInit() {
        // Initial check of active section
        this.checkActiveSection();
    }

    /**
     * Listen to scroll events
     */
    @HostListener('window:scroll')
    onScroll(): void {
        requestAnimationFrame(() => {
            this.checkActiveSection();
        });
    }

    /**
     * Check which section is currently in the viewport
     */
    private checkActiveSection(): void {
        const scrollPosition = window.pageYOffset + window.innerHeight / 3;

        for (const sectionId of this.sectionIds) {
            const element = document.getElementById(sectionId);
            if (element) {
                const { top, bottom } = element.getBoundingClientRect();
                const elementTop = top + window.pageYOffset;
                const elementBottom = bottom + window.pageYOffset;

                if (
                    scrollPosition >= elementTop &&
                    scrollPosition < elementBottom
                ) {
                    if (this.activeSection !== sectionId) {
                        this.activeSection = sectionId;
                        console.log('Active section:', this.activeSection); // Pour le débogage
                    }
                    return; // Sort de la boucle dès qu'une section active est trouvée
                }
            }
        }
    }

    /**
     * Scroll to the selected section
     */
    scrollToSection(sectionId: string): void {
        const element = document.getElementById(sectionId);
        if (element) {
            const headerOffset = 80; // Ajustez selon la hauteur de votre header
            const elementPosition = element.offsetTop - headerOffset;

            window.scrollTo({
                top: elementPosition,
                behavior: 'smooth',
            });

            this.activeSection = sectionId;
            this.isMenuOpen = false;
        }
    }

    /**
     * Toggle mobile menu
     */
    toggleMenu(): void {
        this.isMenuOpen = !this.isMenuOpen;
    }

    /**
     * Check if a section is currently active
     */
    isSectionActive(sectionId: string): boolean {
        return this.activeSection === sectionId;
    }
}
