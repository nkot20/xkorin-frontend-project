import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTabsModule } from '@angular/material/tabs';

interface GalleryItem {
    id: number;
    imageUrl: string;
    title: string;
    category: string;
    description?: string;
}

@Component({
    selector: 'app-gallery',
    standalone: true,
    imports: [CommonModule, MatTabsModule],
    templateUrl: './gallery.component.html',
    styleUrls: ['./gallery.component.scss'],
})
export class GalleryComponent {
    // Gallery categories
    categories: string[] = ['All', 'Conference', 'Application', 'Activitie'];

    // Active category filter
    activeCategory: string = 'All';

    // Gallery items data
    galleryItems: GalleryItem[] = [
        {
            id: 1,
            imageUrl: 'assets/images/persons/man-confidence-1.jpg',
            title: 'Risk Management',
            category: 'Application',
            description: 'Strategic risk management process visualization',
        },
        {
            id: 2,
            imageUrl: 'assets/images/persons/p1.png',
            title: 'Investment Vehicles',
            category: 'Conference',
            description:
                'Representative diagram of vehicle investment in Cameroon',
        },
        // Add more gallery items as needed
    ];

    // Filter items based on selected category
    get filteredItems(): GalleryItem[] {
        if (this.activeCategory === 'All') {
            return this.galleryItems;
        }
        return this.galleryItems.filter(
            (item) => item.category === this.activeCategory
        );
    }

    // Handle category change
    setCategory(category: string): void {
        this.activeCategory = category;
    }
}
