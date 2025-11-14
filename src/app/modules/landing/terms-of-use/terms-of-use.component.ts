import { Component, OnInit, ViewEncapsulation } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { SeoService } from 'app/core/seo/seo.service';

@Component({
  selector: 'app-terms-of-use',
  templateUrl: './terms-of-use.component.html',
  styleUrls: ['./terms-of-use.component.scss'],
  encapsulation: ViewEncapsulation.None,
  standalone: true,
  imports: [RouterLink, CommonModule],
})
export class TermsOfUseComponent implements OnInit {
  lastUpdated: string;

  constructor(private seoService: SeoService) {
    this.lastUpdated = new Date().toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  }

  ngOnInit(): void {
    // Set SEO meta tags
    this.seoService.updateMetaTags({
      title: 'Terms of Use - Xkorin',
      description:
        'Xkorin Terms of Use. Read our terms and conditions governing the use of our platform for program management and impact measurement services.',
      keywords: 'terms of use, terms and conditions, user agreement, service terms, Xkorin terms',
      ogUrl: 'https://xkorin.com/terms-of-use',
      ogTitle: 'Terms of Use - Xkorin',
      ogDescription: 'Read the terms and conditions for using Xkorin platform.',
    });
  }
}
