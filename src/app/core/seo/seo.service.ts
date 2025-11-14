import { Injectable } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { Router } from '@angular/router';

export interface SeoMetaTags {
  title: string;
  description: string;
  keywords?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  ogUrl?: string;
  twitterTitle?: string;
  twitterDescription?: string;
  twitterImage?: string;
}

@Injectable({
  providedIn: 'root',
})
export class SeoService {
  private readonly defaultOgImage = 'https://xkorin.com/assets/images/logo/logo-bg-white.jpg';
  private readonly baseUrl = 'https://xkorin.com';

  constructor(private title: Title, private meta: Meta, private router: Router) {}

  /**
   * Update SEO meta tags for a page
   */
  updateMetaTags(seoData: SeoMetaTags): void {
    // Update page title
    this.title.setTitle(seoData.title);

    // Update or create meta description
    if (this.meta.getTag('name="description"')) {
      this.meta.updateTag({ name: 'description', content: seoData.description });
    } else {
      this.meta.addTag({ name: 'description', content: seoData.description });
    }

    // Update keywords if provided
    if (seoData.keywords) {
      if (this.meta.getTag('name="keywords"')) {
        this.meta.updateTag({ name: 'keywords', content: seoData.keywords });
      } else {
        this.meta.addTag({ name: 'keywords', content: seoData.keywords });
      }
    }

    // Get current URL for Open Graph
    const currentUrl = seoData.ogUrl || `${this.baseUrl}${this.router.url}`;
    const ogImage = seoData.ogImage || this.defaultOgImage;
    const ogTitle = seoData.ogTitle || seoData.title;
    const ogDescription = seoData.ogDescription || seoData.description;

    // Update Open Graph tags
    this.updateOrCreateMetaTag('property', 'og:type', 'website');
    this.updateOrCreateMetaTag('property', 'og:url', currentUrl);
    this.updateOrCreateMetaTag('property', 'og:title', ogTitle);
    this.updateOrCreateMetaTag('property', 'og:description', ogDescription);
    this.updateOrCreateMetaTag('property', 'og:image', ogImage);

    // Update Twitter Card tags
    const twitterTitle = seoData.twitterTitle || seoData.title;
    const twitterDescription = seoData.twitterDescription || seoData.description;
    const twitterImage = seoData.twitterImage || this.defaultOgImage;

    this.updateOrCreateMetaTag('property', 'twitter:card', 'summary_large_image');
    this.updateOrCreateMetaTag('property', 'twitter:url', currentUrl);
    this.updateOrCreateMetaTag('property', 'twitter:title', twitterTitle);
    this.updateOrCreateMetaTag('property', 'twitter:description', twitterDescription);
    this.updateOrCreateMetaTag('property', 'twitter:image', twitterImage);
  }

  /**
   * Helper method to update or create meta tag
   */
  private updateOrCreateMetaTag(attr: string, selector: string, content: string): void {
    const existingTag = this.meta.getTag(`${attr}="${selector}"`);
    if (existingTag) {
      this.meta.updateTag({ [attr]: selector, content });
    } else {
      this.meta.addTag({ [attr]: selector, content });
    }
  }
}
