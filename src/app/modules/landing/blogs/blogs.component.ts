import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

// Interfaces
interface BlogPost {
  id: string;
  category: string;
  title: string;
  description: string;
  imageUrl: string;
  date: string;
}

interface BlogSection {
  title: string;
  subtitle: string;
  posts: BlogPost[];
}

// Blog Data
const BLOG_DATA: BlogSection = {
  title: 'Explore Blogs & Insights',
  subtitle: 'Discover the People Behind Xkorin and Their Contributions to Trust-Based Development',
  posts: [
    {
      id: '1',
      category: 'Leadership & Strategy',
      title: 'Antoinette Nyoung: Executive Director Europe at Xkorin',
      description:
        "Embodies Xkorin's strategic leadership in Europe. Visionary and deeply committed to Africa–Europe cooperation, she strengthens credibility, visibility, and trust among donors, institutions, and impact-driven leaders. Based between Paris and Brussels, she leads Xkorin's international partnership strategy and positions it as Africa's leading TrustTech model. Her conviction: \"Europe and Africa share the same future — built on trust, transparency, and co-innovation.\"",
      imageUrl: 'assets/images/persons/Antoinette.jpg',
      date: 'November 20, 2024',
    },
    {
      id: '2',
      category: 'Technology & AI',
      title: 'Nicolas Méric: Co-Designer of the Imprints',
      description:
        "Founder of DreamQuark, pioneer in Explainable AI, and CEO of Société Générale AI. He holds a unique place in Xkorin's history as the originator of the Imprints concept. His vision: making data human, readable, and actionable to restore trust. The Imprints framework he helped establish laid the foundation for the Inclusive Trust Index, combining data science, banking strategy, and technological responsibility.",
      imageUrl: 'assets/images/persons/nicolasmeric.jpg',
      date: 'October 12, 2024',
    },
    {
      id: '3',
      category: 'Engineering & Development',
      title: 'Nkot A Zock Honoré Étienne: Lead Developer & Researcher',
      description:
        "Technical and intellectual pillar of Xkorin's genesis. Lead Developer who designed the first functional prototypes of the funding management and impact measurement system. His engineering thesis explored the systemic and algorithmic dimension of the Imprints, establishing the platform's technical, logical, and security foundations.",
      imageUrl: 'assets/images/persons/Nkot.jpg',
      date: 'August 29, 2024',
    },
    {
      id: '4',
      category: 'Leadership & Vision',
      title: 'Mathias Mondo: Founder & Creator of Xkorin',
      description:
        'Founder and creator of Xkorin, an innovative platform for funding management, matchmaking, and impact measurement designed to restore trust between donors, project leaders, and public institutions. At the intersection of applied research, digital governance, and inclusive development, he structured Xkorin around the Inclusive Trust Index and performance Imprints. A pragmatic visionary, he promotes an African innovation model based on transparency, ethical data, and accountability. His conviction: "Trust is the first resource to restore in order to rebuild development."',
      imageUrl: 'assets/images/persons/mondo3.jpg',
      date: 'July 5, 2024',
    },
    {
      id: '5',
      category: 'Impact & Inclusion',
      title: 'Cécile Thiakane: Towards Equity Without Compromising Our Values',
      description:
        "Cécile Thiakane's article, which explores gender inequalities in Senegal, highlights the challenge of **gender equity in project funding while respecting core values**. Xkorin leverages this analysis to turn this socio-cultural challenge into measurable and auditable impact indicators ('Gender & Leave No One Behind'). Our platform provides traceability and visualization tools to ensure that inclusion is not just a statement, but a tangible outcome for donors and project implementers.",
      imageUrl: 'assets/images/persons/cecile.jpg',
      date: 'November 13, 2025',
    },
  ],
};

@Component({
  selector: 'app-blogs',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatChipsModule, MatButtonModule, MatIconModule],
  templateUrl: './blogs.component.html',
  styleUrls: ['./blogs.component.scss'],
})
export class BlogsComponent implements OnInit, OnDestroy {
  blogSection: BlogSection = BLOG_DATA;
  currentPage = 0;
  private autoScrollInterval: any;
  private readonly SCROLL_INTERVAL = 8000; // 8 seconds - more time to read
  isPaused = false;

  ngOnInit(): void {
    this.startAutoScroll();
  }

  ngOnDestroy(): void {
    this.stopAutoScroll();
  }

  private startAutoScroll(): void {
    if (this.isPaused) {
      return;
    }
    this.stopAutoScroll(); // Clear any existing interval
    this.autoScrollInterval = setInterval(() => {
      if (!this.isPaused) {
        this.nextPage();
      }
    }, this.SCROLL_INTERVAL);
  }

  private stopAutoScroll(): void {
    if (this.autoScrollInterval) {
      clearInterval(this.autoScrollInterval);
      this.autoScrollInterval = null;
    }
  }

  onMouseEnter(): void {
    this.isPaused = true;
    this.stopAutoScroll();
  }

  onMouseLeave(): void {
    this.isPaused = false;
    this.startAutoScroll();
  }

  nextPage(): void {
    this.currentPage = (this.currentPage + 1) % this.blogSection.posts.length;
  }

  onNextClick(): void {
    this.nextPage();
    this.restartAutoScroll();
  }

  previousPage(): void {
    this.currentPage =
      this.currentPage === 0 ? this.blogSection.posts.length - 1 : this.currentPage - 1;
    this.restartAutoScroll();
  }

  onDotClick(index: number): void {
    this.currentPage = index;
    this.restartAutoScroll();
  }

  private restartAutoScroll(): void {
    this.stopAutoScroll();
    // Restart after a short delay to allow user to read
    setTimeout(() => {
      if (!this.isPaused) {
        this.startAutoScroll();
      }
    }, 2000);
  }

  getPageIndices(): number[] {
    return Array.from({ length: this.blogSection.posts.length }, (_, i) => i);
  }

  getSidePosts(currentIndex: number): BlogPost[] {
    const totalPosts = this.blogSection.posts.length;
    const sidePosts: BlogPost[] = [];

    // Get the next 2 posts (or fewer if we're near the end)
    for (let i = 1; i <= 3 && i < totalPosts; i++) {
      const index = (currentIndex + i) % totalPosts;
      sidePosts.push(this.blogSection.posts[index]);
    }

    return sidePosts;
  }

  onSidePostClick(postId: string): void {
    const index = this.blogSection.posts.findIndex((post) => post.id === postId);
    if (index !== -1) {
      this.currentPage = index;
      this.restartAutoScroll();
    }
  }
}
