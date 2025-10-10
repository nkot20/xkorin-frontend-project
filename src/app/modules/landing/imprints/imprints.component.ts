import {
  Component,
  OnInit,
  HostListener,
  ViewChild,
  ElementRef,
  OnDestroy,
  AfterViewInit,
} from '@angular/core';
import { CommonModule } from '@angular/common';

interface ImprintCard {
  icon: string;
  title: string;
  image: string;
  evidence: string;
  description: string;
  backContent: {
    title: string;
    description: string;
    stats?: { label: string; value: string }[];
  };
}

@Component({
  selector: 'app-imprints',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './imprints.component.html',
  styleUrls: ['./imprints.component.scss'],
})
export class ImprintsComponent implements OnInit, OnDestroy, AfterViewInit {
  @ViewChild('cardsContainer') cardsContainer!: ElementRef;

  // Track scroll position and buttons visibility
  showLeftButton = false;
  showRightButton = true;

  // Performance optimization
  isVisible = false;
  loadedImages = new Set<string>();
  private observer?: IntersectionObserver;

  // Array of imprint cards data
  imprints: ImprintCard[] = [
    {
      icon: 'assets/images/site/icons/vulnerability-icon.svg',
      title: 'Vulnerability imprint',
      image: 'assets/images/site/images/vulnerability.jpg',
      evidence: 'Risk assessment',
      description:
        'Evaluates the internal and external vulnerabilities of your organization to identify major risks and improve resilience.',
      backContent: {
        title: 'Risk assessment framework',
        description:
          'Our comprehensive vulnerability assessment helps you identify and address potential risks before they become problems.',
        stats: [
          { label: 'Risk coverage', value: '95%' },
          { label: 'Success rate', value: '89%' },
          { label: 'Implementation time', value: '2-4 weeks' },
        ],
      },
    },
    {
      icon: 'assets/images/site/icons/training-icon.svg',
      title: 'Training imprint',
      image: 'assets/images/site/images/training.jpg',
      evidence: 'Skill analysis',
      description:
        'Analyzes the skills and capabilities of your teams to promote upskilling and support organizational growth.',
      backContent: {
        title: 'Skill Development Program',
        description:
          'Custom-tailored training programs designed to enhance team capabilities and drive organizational success.',
        stats: [
          { label: 'Skill improvement', value: '78%' },
          { label: 'Team satisfaction', value: '92%' },
          { label: 'ROI', value: '3.5x' },
        ],
      },
    },
    {
      icon: 'assets/images/site/icons/entrepreneurial-icon.svg',
      title: 'Entrepreneurial Imprint',
      image: 'assets/images/site/images/entrepreneurial.jpg',
      evidence: 'Innovation Metrics',
      description:
        'Measures innovation and initiative within your organization to foster a strong entrepreneurial culture.',
      backContent: {
        title: 'Innovation metrics',
        description:
          "Track and boost your organization's innovative potential through our proven methodology.",
        stats: [
          { label: 'Innovation rate', value: '85%' },
          { label: 'Market impact', value: '67%' },
          { label: 'Growth Rate', value: '2.8x' },
        ],
      },
    },
    {
      icon: 'assets/images/site/icons/modernization-icon.svg',
      title: 'Modernization imprint',
      image: 'assets/images/site/images/modernization.jpg',
      evidence: 'Digital readiness',
      description:
        'Assesses your ability to adopt new technologies and adapt to a changing environment.',
      backContent: {
        title: 'Digital transformation',
        description:
          'Accelerate your digital journey with our modernization framework and proven methodologies.',
        stats: [
          { label: 'Tech adoption', value: '91%' },
          { label: 'Efficiency gain', value: '45%' },
          { label: 'Cost reduction', value: '32%' },
        ],
      },
    },
    {
      icon: 'assets/images/site/icons/well-being-icon.svg',
      title: 'Well Being imprint',
      image: 'assets/images/site/images/well-being.jpg',
      evidence: 'Wellness assessment',
      description:
        'Evaluates employee satisfaction, work-life balance, and overall organizational well-being to create a healthy workplace culture.',
      backContent: {
        title: 'Employee wellness program',
        description:
          'Comprehensive well-being assessment and improvement programs to enhance employee satisfaction and productivity.',
        stats: [
          { label: 'Employee satisfaction', value: '88%' },
          { label: 'Work-life balance', value: '76%' },
          { label: 'Retention rate', value: '94%' },
        ],
      },
    },
  ];
  constructor() {}

  ngOnInit(): void {
    // Don't call checkScrollButtons here as cardsContainer is not available yet
  }

  ngAfterViewInit(): void {
    this.setupIntersectionObserver();
    // Call checkScrollButtons after view is initialized
    setTimeout(() => {
      this.checkScrollButtons();
    }, 100);
  }

  ngOnDestroy(): void {
    if (this.observer) {
      this.observer.disconnect();
    }
  }

  private setupIntersectionObserver(): void {
    // Use native IntersectionObserver API
    if ('IntersectionObserver' in window) {
      this.observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              this.isVisible = true;
              this.loadImages();
              // Disconnect after first intersection to avoid repeated calls
              if (this.observer) {
                this.observer.disconnect();
              }
            }
          });
        },
        { threshold: 0.1 }
      );

      // Observe the section element
      const sectionElement = document.querySelector('#imprintsSection');
      if (sectionElement && this.observer) {
        this.observer.observe(sectionElement);
      }
    } else {
      // Fallback for browsers that don't support IntersectionObserver
      this.isVisible = true;
      this.loadImages();
    }
  }

  private loadImages(): void {
    // Only load images when component is visible
    this.imprints.forEach((imprint) => {
      if (!this.loadedImages.has(imprint.image)) {
        const img = new Image();
        img.onload = () => {
          this.loadedImages.add(imprint.image);
        };
        img.src = imprint.image;
      }
    });
  }

  onImageLoad(imageSrc: string, event: any): void {
    this.loadedImages.add(imageSrc);
    // Add loaded class with progressive delay
    const imgElement = event.target;
    const cardIndex = this.imprints.findIndex((imprint) => imprint.image === imageSrc);
    const delay = cardIndex * 200; // 200ms delay between each image

    setTimeout(() => {
      imgElement.classList.add('loaded');
    }, delay);
  }

  onImageError(imageSrc: string, event: any): void {
    console.warn(`Failed to load image: ${imageSrc}`);
    const imgElement = event.target;
    // Add error class for styling
    imgElement.classList.add('error');
    // Set a placeholder image
    imgElement.src =
      'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzUwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMzUwIiBoZWlnaHQ9IjIwMCIgZmlsbD0iI2YzZjRmNiIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMTQiIGZpbGw9IiM5Y2EzYWYiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIj5JbWFnZSBub3QgZm91bmQ8L3RleHQ+PC9zdmc+';
  }

  // Scroll handler
  onScroll(): void {
    this.checkScrollButtons();
  }

  // Check if scroll buttons should be shown
  private checkScrollButtons(): void {
    if (!this.cardsContainer?.nativeElement) {
      return;
    }
    const element = this.cardsContainer.nativeElement;
    this.showLeftButton = element.scrollLeft > 0;
    this.showRightButton = element.scrollLeft < element.scrollWidth - element.clientWidth;
  }

  scrollLeft(): void {
    if (!this.cardsContainer?.nativeElement) {
      return;
    }
    const container = this.cardsContainer.nativeElement;
    const cardElement = container.querySelector('.card');
    if (!cardElement) {
      return;
    }
    const cardWidth = cardElement.offsetWidth;
    const scrollAmount = cardWidth + 24;
    container.scrollBy({
      left: -scrollAmount,
      behavior: 'smooth',
    });
    // Update button visibility after scroll
    setTimeout(() => {
      this.checkScrollButtons();
    }, 300);
  }

  scrollRight(): void {
    if (!this.cardsContainer?.nativeElement) {
      return;
    }
    const container = this.cardsContainer.nativeElement;
    const cardElement = container.querySelector('.card');
    if (!cardElement) {
      return;
    }
    const cardWidth = cardElement.offsetWidth;
    const scrollAmount = cardWidth + 24;
    container.scrollBy({
      left: scrollAmount,
      behavior: 'smooth',
    });
    // Update button visibility after scroll
    setTimeout(() => {
      this.checkScrollButtons();
    }, 300);
  }
}
