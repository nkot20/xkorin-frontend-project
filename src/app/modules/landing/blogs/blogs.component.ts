import { Component } from '@angular/core';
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

// Mock Data
const BLOG_DATA: BlogSection = {
    title: 'Explore Blogs & Insights',
    subtitle: 'Consult Our Articles, Document Relating To Our Application',
    posts: [
        {
            id: '1',
            category: 'Software Engineer',
            title: 'He wrote his dissertation on the confidence index',
            description: '',
            imageUrl: 'assets/images/persons/women-confidence2.webp',
            date: 'July 5, 2024',
        },
        {
            id: '2',
            category: 'Digital Marketing',
            title: 'Vulnerability fingerprint documentation',
            description:
                'learn everything about the footprint which allows you to see the weaknesses of your business',
            imageUrl: 'assets/images/persons/p2.png',
            date: 'July 5, 2024',
        },
        {
            id: '3',
            category: 'Digital Marketing',
            title: 'She did her internship on xkorin',
            description: 'A young 21 year old student supports on xkorin',
            imageUrl: 'assets/images/persons/women-confidence1.jpg',
            date: 'July 5, 2024',
        },
    ],
};

@Component({
    selector: 'app-blogs',
    standalone: true,
    imports: [
        CommonModule,
        MatCardModule,
        MatChipsModule,
        MatButtonModule,
        MatIconModule,
    ],
    templateUrl: './blogs.component.html',
    styleUrls: ['./blogs.component.scss'],
})
export class BlogsComponent {
    blogSection: BlogSection = BLOG_DATA;
    currentPage = 0;
    private autoScrollInterval: any;
    private readonly SCROLL_INTERVAL = 5000; // 5 seconds

    ngOnInit(): void {
        this.startAutoScroll();
    }

    ngOnDestroy(): void {
        this.stopAutoScroll();
    }

    private startAutoScroll(): void {
        this.autoScrollInterval = setInterval(() => {
            this.nextPage();
        }, this.SCROLL_INTERVAL);
    }

    private stopAutoScroll(): void {
        if (this.autoScrollInterval) {
            clearInterval(this.autoScrollInterval);
        }
    }

    nextPage(): void {
        this.currentPage =
            (this.currentPage + 1) % this.blogSection.posts.length;
    }

    previousPage(): void {
        this.currentPage =
            this.currentPage === 0
                ? this.blogSection.posts.length - 1
                : this.currentPage - 1;
    }

    onDotClick(index: number): void {
        this.currentPage = index;
        this.stopAutoScroll();
        this.startAutoScroll();
    }
}
