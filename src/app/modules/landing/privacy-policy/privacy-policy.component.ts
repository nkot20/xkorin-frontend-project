import { Component, OnInit, ViewEncapsulation } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { SeoService } from 'app/core/seo/seo.service';

@Component({
  selector: 'app-privacy-policy',
  templateUrl: './privacy-policy.component.html',
  styleUrls: ['./privacy-policy.component.scss'],
  encapsulation: ViewEncapsulation.None,
  standalone: true,
  imports: [RouterLink, CommonModule],
})
export class PrivacyPolicyComponent implements OnInit {
  lastUpdated: string;
  effectiveDate: string;

  constructor(private seoService: SeoService) {
    this.lastUpdated = new Date().toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
    this.effectiveDate = this.lastUpdated;
  }

  ngOnInit(): void {
    // Set SEO meta tags
    this.seoService.updateMetaTags({
      title: 'Privacy Policy - Xkorin',
      description:
        'Xkorin Privacy Policy. Learn how we collect, use, and protect your personal information when you use our platform for program management and impact measurement.',
      keywords:
        'privacy policy, data protection, personal information, GDPR, user privacy, Xkorin privacy',
      ogUrl: 'https://xkorin.com/privacy-policy',
      ogTitle: 'Privacy Policy - Xkorin',
      ogDescription: 'Learn how Xkorin collects, uses, and protects your personal information.',
    });
  }
}
