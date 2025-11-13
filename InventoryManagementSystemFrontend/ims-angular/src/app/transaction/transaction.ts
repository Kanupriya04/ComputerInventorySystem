import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Pagination } from '../pagination/pagination';
import { ApiService } from '../service/api';
import { Router } from '@angular/router';

@Component({
  selector: 'app-transaction',
  standalone: true,
  imports: [CommonModule,FormsModule,Pagination],
  templateUrl: './transaction.html',
  styleUrls: ['./transaction.css']
})
export class Transaction implements OnInit {

  constructor(private apiService: ApiService,private router: Router) { }

  transactions: any[] = [];
  allTransactions: any[] = [];
  hasDateField: boolean = true;
  message: string = '';
  searchInput: string = '';
  valueToSearch: string = '';
  currentPage: number = 1;
  totalPages: number = 0;
  itemsPerPage: number = 7;

  ngOnInit(): void {

    this.loadTransactions();
  }

  loadTransactions(): void {
    this.apiService.getAllTransactions(this.valueToSearch).subscribe(
      (response: any) => {
        const transactions = response.transactions || [];
        this.allTransactions = transactions;
        this.applyFilterAndPaginate();
      },
      (error: any) => {
        this.showMessage(error?.error?.message || error?.message || "Unable to fetch transactions");
      }
    );
  }

  handleSearch(): void {
    this.valueToSearch = this.searchInput;
    this.currentPage = 1;
    // Filter locally for fast UX and to work even if backend ignores the param
    this.applyFilterAndPaginate();
  }

  //Navigate to transaction details page

  navigateToTransactionDetails(transactionId: string): void {
    this.router.navigate([`/transaction/${transactionId}`]);
  }

  onPageChange(page: number): void {
    this.currentPage = page;
    this.applyFilterAndPaginate();
  }

  private showMessage(message: string): void {
    this.message = message;
    setTimeout(() => {
      this.message = '';
    }, 4000);
  }

  // Lightweight formatter to display a transaction's date robustly across common backend formats
  // Tries fields: createdAt, createdDate, date, timestamp, created_on, createdOn
  // Supports: Date object, epoch millis (number or numeric string), ISO strings; falls back to raw string or '-'
  formatTransactionDate(tr: any): string {
    if (!tr) return '-';
    const candidate = this.getDateCandidate(tr);
    if (candidate == null) return '-';

    try {
      if (candidate instanceof Date) {
        return candidate.toLocaleString();
      }

      if (typeof candidate === 'number') {
        return new Date(candidate).toLocaleString();
      }

      if (typeof candidate === 'string') {
        const s = candidate.trim();
        // Numeric string -> epoch millis
        if (/^\d+$/.test(s)) {
          const millis = parseInt(s, 10);
          if (!isNaN(millis)) return new Date(millis).toLocaleString();
        }

        // ISO or parseable date string
        const parsed = Date.parse(s);
        if (!isNaN(parsed)) return new Date(parsed).toLocaleString();

        // Handle common dd/MM/yyyy or dd-MM-yyyy by converting to yyyy-MM-dd
        const m = s.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})(?:\s+(.*))?$/);
        if (m) {
          const day = m[1].padStart(2, '0');
          const month = m[2].padStart(2, '0');
          const year = m[3];
          const rest = m[4] ? 'T' + m[4] : '';
          const isoLike = `${year}-${month}-${day}${rest}`;
          const p2 = Date.parse(isoLike);
          if (!isNaN(p2)) return new Date(p2).toLocaleString();
        }

        // As a last resort, show the raw string
        return s;
      }
    } catch {
      // Ignore and fall through
    }

    return '-';
  }

  private getDateCandidate(tr: any): any {
    if (!tr) return null;
    return tr.createdAt ?? tr.createdDate ?? tr.date ?? tr.timestamp ?? tr.created_on ?? tr.createdOn ?? null;
  }

  private applyFilterAndPaginate(): void {
    // Filter
    const q = (this.valueToSearch || '').trim().toLowerCase();
    let list = this.allTransactions || [];
    if (q) {
      list = list.filter((tr: any) => {
        const desc = String(tr.description ?? '').toLowerCase();
        const type = String(tr.transactionType ?? '').toLowerCase();
        const status = String(tr.status ?? '').toLowerCase();
        const idStr = String(tr.id ?? '').toLowerCase();
        return desc.includes(q) || type.includes(q) || status.includes(q) || idStr.includes(q);
      });
    }

    // Pagination
    this.totalPages = Math.ceil(list.length / this.itemsPerPage) || 0;
    const start = (this.currentPage - 1) * this.itemsPerPage;
    const end = this.currentPage * this.itemsPerPage;
    this.transactions = list.slice(start, end);

    // Column visibility: detect date presence on the current page or overall
    this.hasDateField = list.some(tr => this.getDateCandidate(tr) != null);
  }

}
