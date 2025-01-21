// testimonial.component.ts
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';

interface Testimonial {
    type: 'text' | 'video';
    author: {
        name: string;
        avatar: string;
        position?: string;
        company?: string;
    };
    content: string;
    rating: number;
    source: 'Trustpilot' | 'Google Play';
    videoThumbnail?: string;
}

@Component({
    selector: 'app-testimonial',
    standalone: true,
    imports: [CommonModule, MatIconModule],
    templateUrl: './testimonial.component.html',
    styleUrls: ['./testimonial.component.scss'],
})
export class TestimonialComponent {
    // Left column testimonials
    leftTestimonials: Testimonial[] = [
        {
            type: 'text',
            author: {
                name: 'Guy GEWYTH',
                avatar: 'assets/images/avatars/male-afro-01.jpg',
            },
            content: 'This platform is a game changer!',
            rating: 5,
            source: 'Trustpilot',
        },
        {
            type: 'text',
            author: {
                name: 'Marie ALBERT',
                avatar: 'assets/images/avatars/female-09.jpg',
            },
            content:
                "Thanks to Xkorin's growth potential dashboard, I was able to make well-informed investment decisions",
            rating: 5,
            source: 'Google Play',
        },
        {
            type: 'text',
            author: {
                name: 'Jean Philippe',
                avatar: 'assets/images/avatars/brian-hughes.jpg',
            },
            content:
                'Xkorin has completely transformed how we manage our business operations. The Inclusive Confidence Index® helped us identify key areas for improvement, and with the customized SWOT analysis, we were able to secure new investment opportunities.',
            rating: 5,
            source: 'Trustpilot',
        },
    ];

    // Center video testimonials
    videoTestimonials: Testimonial[] = [
        {
            type: 'video',
            author: {
                name: 'Nicolas Merry',
                position: 'CEO',
                company: 'DreamQuark',
                avatar: 'assets/images/avatars/male-07.jpg',
            },
            content: 'I have never had such customer service.Good.',
            rating: 5,
            source: 'Trustpilot',
            videoThumbnail: 'assets/images/avatars/male-07.jpg',
        },
        {
            type: 'video',
            author: {
                name: 'John Doe',
                position: 'CEO',
                company: 'DreamQuark',
                avatar: 'assets/images/avatars/male-05.jpg',
            },
            content: 'I have never had such customer service Good.',
            rating: 5,
            source: 'Trustpilot',
            videoThumbnail: 'assets/images/avatars/male-05.jpg',
        },
    ];

    // Right column testimonials
    rightTestimonials: Testimonial[] = [
        {
            type: 'text',
            author: {
                name: 'Marie-Ange',
                avatar: 'assets/images/avatars/female-afro.jpg',
            },
            content:
                "As a government official, we needed a reliable tool to assess the impact of our public initiatives. Xkorin provided us with an easy-to-use tracking system that measures the real impact on beneficiaries. It's been an essential part of our policy-making process.I highly recommend Xkorin for any entrepreneur looking to grow their business!",
            rating: 5,
            source: 'Trustpilot',
        },
        {
            type: 'text',
            author: {
                name: 'Désiré AMBADIANG',
                avatar: 'assets/images/avatars/male-afro-02.jpg',
            },
            content:
                "Our company adopted Xkorin to boost employee engagement and foster innovation. The Mercato feature connected us with CSR initiatives, and we feel more involved in driving positive change within our organization. It's a fantastic tool!",
            rating: 5,
            source: 'Google Play',
        },
    ];
}
