import { Component, OnInit, OnDestroy, ViewEncapsulation, HostListener } from '@angular/core';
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
import { SeoService } from 'app/core/seo/seo.service';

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
export class LandingHomeComponent implements OnInit, OnDestroy {
  isMenuOpen = false;
  activeSection = '';
  private readonly sectionIds = [
    'home',
    'profile',
    'imprints',
    'services',
    'lnob',
    'pricing',
    'blogs',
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

  constructor(private seoService: SeoService) {}

  private autoScrollInterval: any;

  ngOnInit() {
    // Set SEO meta tags
    this.seoService.updateMetaTags({
      title: 'Xkorin - Manage your programs with Transparency and Impact',
      description:
        'The complete enterprise platform for funders and project holders. Manage your programs with our Inclusive Confidence Index, measure real impact through imprints (vulnerability, training, entrepreneurial, modernization) and generate auditable reports with LNOB tracking.',
      keywords:
        'program management, impact measurement, transparency, LNOB, gender disaggregation, auditable reports, funders, project holders, development programs, impact assessment, imprints, index, inclusive confidence index, vulnerability imprint, training imprint, entrepreneurial imprint, modernization imprint',
      ogUrl: 'https://xkorin.com/home',
      ogTitle: 'Xkorin - Manage your programs with Transparency and Impact',
      ogDescription:
        'The complete enterprise platform for funders and project holders. Manage your programs with our Inclusive Confidence Index, measure real impact through imprints and generate auditable reports with LNOB tracking.',
    });

    this.startAutoScroll();
    // Initialize active section on page load
    setTimeout(() => {
      this.checkActiveSection();
    }, 100);
  }

  ngOnDestroy() {
    this.stopAutoScroll();
  }

  private startAutoScroll() {
    const scrollContainer = document.querySelector('.partners-track');
    if (scrollContainer) {
      this.autoScrollInterval = setInterval(() => {
        scrollContainer.scrollLeft += 1;
        if (scrollContainer.scrollLeft >= scrollContainer.scrollWidth / 2) {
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
    const scrollPosition = window.pageYOffset + window.innerHeight / 3; // Use 1/3 for better detection
    let activeSection = '';

    // Check sections in order
    for (let i = this.sectionIds.length - 1; i >= 0; i--) {
      const sectionId = this.sectionIds[i];
      const element = document.getElementById(sectionId);

      if (element) {
        const { top } = element.getBoundingClientRect();
        const elementTop = top + window.pageYOffset;

        // If we've scrolled past the top of this section, it's active
        if (scrollPosition >= elementTop - 100) {
          // 100px offset for better UX
          activeSection = sectionId;
          break;
        }
      }
    }

    // Fallback to first section if none found
    if (!activeSection) {
      activeSection = this.sectionIds[0];
    }

    if (this.activeSection !== activeSection) {
      this.activeSection = activeSection;
    }
  }

  /**
   * Scroll to the selected section
   */
  scrollToSection(sectionId: string): void {
    const element = document.getElementById(sectionId);
    if (element) {
      const headerOffset = 80; // Adjust according to the height of your header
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
