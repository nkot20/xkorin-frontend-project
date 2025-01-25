import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { debounceTime, distinctUntilChanged } from 'rxjs';
import { MatIconModule } from '@angular/material/icon';

export interface FaqItem {
    category: string;
    question: string;
    answer: string;
}

export interface FaqData {
    categories: string[];
    items: FaqItem[];
}

const FAQ_DATA: FaqData = {
    categories: ['General', 'Features', 'Security', 'Pricing'],
    items: [
        {
            category: 'General',
            question: 'What is Xkorin?',
            answer: 'Xkorin is a comprehensive business analysis platform designed for SMEs, offering tools for financial audits, SWOT analysis, and innovation marketplace access.',
        },
        {
            category: 'Features',
            question: 'What are the main features of Xkorin?',
            answer: 'Main features include online audits for SMEs, SWOT analysis tools, and access to The Mercato (our open innovation marketplace).',
        },
        {
            category: 'Security',
            question: 'How secure is my data with Xkorin?',
            answer: 'We use enterprise-grade security protocols, including end-to-end encryption, regular security audits, and comply with GDPR and industry standards.',
        },
    ],
};

@Component({
    selector: 'app-faq',
    standalone: true,
    imports: [
        CommonModule,
        MatExpansionModule,
        MatInputModule,
        MatSelectModule,
        ReactiveFormsModule,
        MatIconModule,
    ],
    templateUrl: './faq.component.html',
    styleUrls: ['./faq.component.scss'],
})
export class FaqComponent implements OnInit {
    faqData = FAQ_DATA;
    filteredItems = FAQ_DATA.items;
    categoryControl = new FormControl('all');
    searchControl = new FormControl('');

    ngOnInit(): void {
        this.setupFilters();
    }

    private setupFilters(): void {
        this.categoryControl.valueChanges
            .pipe(distinctUntilChanged())
            .subscribe(() => this.filterFaq());

        this.searchControl.valueChanges
            .pipe(debounceTime(300), distinctUntilChanged())
            .subscribe(() => this.filterFaq());
    }

    private filterFaq(): void {
        const category = this.categoryControl.value;
        const search = this.searchControl.value?.toLowerCase() || '';

        this.filteredItems = this.faqData.items.filter((item) => {
            const matchesCategory =
                category === 'all' || item.category === category;
            const matchesSearch =
                !search ||
                item.question.toLowerCase().includes(search) ||
                item.answer.toLowerCase().includes(search);
            return matchesCategory && matchesSearch;
        });
    }

    resetFilters(): void {
        this.categoryControl.setValue('all');
        this.searchControl.setValue('');
    }
}
