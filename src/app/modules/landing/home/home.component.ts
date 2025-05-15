import {
    Component,
    OnInit,
    ViewEncapsulation,
    HostListener,
    ElementRef,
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
import { ContactComponent } from '../contact/contact.component';
import { FaqComponent } from '../faq/faq.component';

interface Partner {
    name: string;
    logo: string;
    alt: string;
}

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
        ContactComponent,
        FaqComponent,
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

    conspartners: Partner[] = [
        {
            name: 'Partner 1',
            logo: 'assets/images/logosif/972a48f46011314ee6896ff2bb853376-removebg-preview1.png',
            alt: 'Partner 1 Logo',
        },
        {
            name: 'Partner 2',
            logo: 'assets/images/logosif/AFD_GROUPE_2_Logo_2021-1680.jpg',
            alt: 'Partner 2 Logo',
        },
        {
            name: 'Partner 3',
            logo: 'assets/images/logosif/LOGO-CORIS BANK.jpeg.jpg',
            alt: 'Partner 3 Logo',
        },
        {
            name: 'Partner 4',
            logo: 'assets/images/logosif/LOGO-CCA.jpeg.jpg',
            alt: 'Partner 4 Logo',
        },
        {
            name: 'Partner 5',
            logo: 'assets/images/logosif/LOGO-BAD.jpeg.jpg',
            alt: 'Partner 5 Logo',
        },
        {
            name: 'Partner 6',
            logo: 'assets/images/logosif/LOGO-ORABANK.jpeg.jpg',
            alt: 'Partner 6 Logo',
        },
    ];
    constructor(private elementRef: ElementRef) {}

    private autoScrollInterval: any;

    ngOnInit() {
        this.startAutoScroll();
    }

    ngOnDestroy() {
        this.stopAutoScroll();
    }

    private startAutoScroll() {
        const scrollContainer = document.querySelector('.partners-track');
        if (scrollContainer) {
            this.autoScrollInterval = setInterval(() => {
                scrollContainer.scrollLeft += 1;
                if (
                    scrollContainer.scrollLeft >=
                    scrollContainer.scrollWidth / 2
                ) {
                    scrollContainer.scrollLeft = 0;
                }
            }, 30);
        }
    }

    private stopAutoScroll() {
        if (this.autoScrollInterval) {
            clearInterval(this.autoScrollInterval);
        }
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

    /**
     * management language
     */
    currentLang = 'EN';
    isLanguageDropdownOpen = false;

    /**
     * Toggle language dropdown visibility
     */
    toggleLanguageDropdown(event: Event): void {
        event.stopPropagation(); // Prevent event bubbling
        this.isLanguageDropdownOpen = !this.isLanguageDropdownOpen;
    }

    /**
     * Change application language
     */
    changeLanguage(lang: string): void {
        this.currentLang = lang;
        // Here you could implement language change logic
        // For example with ngx-translate or Angular i18n
    }

    /**
     * Close language menu when clicking outside
     */
    @HostListener('document:click', ['$event'])
    closeLanguageDropdown(event: Event): void {
        if (!this.elementRef.nativeElement.contains(event.target)) {
            this.isLanguageDropdownOpen = false;
        }
    }
}
