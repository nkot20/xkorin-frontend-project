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
                name: ' Fabrice Joël Tonnang - Senior Associate at PwC Cameroon',
                avatar: 'assets/images/avatars/fabrice.jpeg',
            },
            content:
                'I had the honor of leading the project to support youth- and women-led MSMEs to develop inclusive value chains in agrifood and the green economy (UNDP-CMR-00360) for UNDP, in collaboration with Dr. Mondo Mathias. This rich collaboration brought to this mission a new type of tool: "footprints." The major advantage of footprints is their ease of use: they allow, through a two-entry table, the exchange of themes common to most companies, using expressions easily understood even by laypeople. In a complex and constantly evolving world, they thus appear to be the solution to the Tower of Babel, enabling effective communication between financiers and entrepreneurs of all stripes imprints are therefore an accelerator.',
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
    ];

    // Right column testimonials
    rightTestimonials: Testimonial[] = [
        {
            type: 'text',
            author: {
                name: 'Mouiche Josué Alain - Director at the SME Promotion Agency',
                avatar: 'assets/images/avatars/josue.jpeg',
            },
            content:
                ' As an Expert/Trainer in certain public and private schemes promoting entrepreneurship, innovation and SMEs, I used the Xkorin application to assess the level of entrepreneurial and social well-being of young, female and senior audiences, whether in school or not, including veterans and victims of war, whether in urban, peri-urban or rural areas. This tool has proven essential in the training courses and seminars that I have prepared and led, by offering a structured, rational and subtle analysis of the current situation, attitudes, skills, knowledge, assets, environment, and areas for improvement of nearly 2,000 beneficiaries. Thanks to the indicators provided by Xkorin, I was able to better adapt my support each time and direct participants towards development, financing and support opportunities adapted to their needs. It is an innovative solution that facilitates their awareness, sometimes their self-determination, and above all their connection with the key players in the entrepreneurial ecosystem and strengthens the impact of the decisions taken by the latter in favor of initiatives to support and strengthen the capacities of the beneficiaries.',
            rating: 5,
            source: 'Trustpilot',
        },
    ];
}
