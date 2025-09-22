import {
  Component,
  Input,
  Output,
  EventEmitter,
  OnInit,
  OnChanges,
  SimpleChanges,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';

export interface PaginationData {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemsPerPage: number;
  showInfo?: boolean;
  maxVisiblePages?: number;
  itemsPerPageOptions?: number[];
}

export interface PaginationEvent {
  page: number;
  itemsPerPage?: number;
}

@Component({
  selector: 'app-pagination',
  standalone: true,
  imports: [CommonModule, MatIconModule],
  templateUrl: './pagination.component.html',
})
export class PaginationComponent implements OnInit, OnChanges {
  @Input() data!: PaginationData;
  @Output() pageChange = new EventEmitter<PaginationEvent>();
  @Output() itemsPerPageChange = new EventEmitter<PaginationEvent>();

  // Default values
  private defaultMaxVisiblePages = 5;
  private defaultShowInfo = true;

  // Computed properties
  get showInfo(): boolean {
    return this.data?.showInfo ?? this.defaultShowInfo;
  }

  get maxVisiblePages(): number {
    return this.data?.maxVisiblePages ?? this.defaultMaxVisiblePages;
  }

  get pageNumbers(): number[] {
    if (!this.data) return [];

    const pages: number[] = [];
    const { currentPage, totalPages } = this.data;

    if (totalPages <= this.maxVisiblePages) {
      // Show all pages if total is less than max visible
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      // Calculate range of pages to show
      const half = Math.floor(this.maxVisiblePages / 2);
      let start = Math.max(1, currentPage - half);
      let end = Math.min(totalPages, start + this.maxVisiblePages - 1);

      // Adjust start if we're near the end
      if (end - start + 1 < this.maxVisiblePages) {
        start = Math.max(1, end - this.maxVisiblePages + 1);
      }

      // Add page numbers
      for (let i = start; i <= end; i++) {
        pages.push(i);
      }
    }

    return pages;
  }

  get startItem(): number {
    if (!this.data) return 0;
    return (this.data.currentPage - 1) * this.data.itemsPerPage + 1;
  }

  get endItem(): number {
    if (!this.data) return 0;
    return Math.min(this.data.currentPage * this.data.itemsPerPage, this.data.totalItems);
  }

  get canGoPrevious(): boolean {
    return this.data?.currentPage > 1;
  }

  get canGoNext(): boolean {
    return this.data?.currentPage < this.data?.totalPages;
  }

  get itemsPerPageOptions(): number[] {
    return this.data?.itemsPerPageOptions || [6, 10, 20, 50];
  }

  ngOnInit(): void {
    this.validateInputs();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['data']) {
      this.validateInputs();
    }
  }

  private validateInputs(): void {
    if (!this.data) {
      console.warn('PaginationComponent: data input is required');
      return;
    }

    if (this.data.currentPage < 1) {
      console.warn('PaginationComponent: currentPage must be >= 1');
    }

    if (this.data.totalPages < 0) {
      console.warn('PaginationComponent: totalPages must be >= 0');
    }

    if (this.data.itemsPerPage < 1) {
      console.warn('PaginationComponent: itemsPerPage must be >= 1');
    }
  }

  onPageClick(page: number): void {
    if (page >= 1 && page <= this.data.totalPages && page !== this.data.currentPage) {
      this.pageChange.emit({ page });
    }
  }

  onPreviousClick(): void {
    if (this.canGoPrevious) {
      this.pageChange.emit({ page: this.data.currentPage - 1 });
    }
  }

  onNextClick(): void {
    if (this.canGoNext) {
      this.pageChange.emit({ page: this.data.currentPage + 1 });
    }
  }

  onItemsPerPageChange(newItemsPerPage: number): void {
    if (newItemsPerPage !== this.data.itemsPerPage && newItemsPerPage > 0) {
      this.itemsPerPageChange.emit({
        page: 1, // Reset to first page when changing items per page
        itemsPerPage: newItemsPerPage,
      });
    }
  }

  // TrackBy function for ngFor optimization
  trackByPage(index: number, page: number): number {
    return page;
  }
}
