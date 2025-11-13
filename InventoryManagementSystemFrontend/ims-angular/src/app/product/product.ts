import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { Pagination } from '../pagination/pagination';
import { ApiService } from '../service/api';
import { Router } from '@angular/router';

@Component({
  selector: 'app-product',
  standalone: true,
  imports: [CommonModule,Pagination],
  templateUrl: './product.html',
  styleUrls: ['./product.css']
})
export class Product implements OnInit {

  constructor(private apiService: ApiService, private router: Router) {}
  products: any[] = [];
  message: string = '';
  currentPage: number = 1;
  totalPages: number = 0;
  itemPerPage: number = 10;

  ngOnInit() {
    this.fetchProducts();
  }

  fetchProducts() {
    this.apiService.getAllProducts().subscribe({
      next:(res: any) => {
        
          const products = res.products || [];
          const total = products.length;
          this.totalPages = Math.max(1, Math.ceil(total / this.itemPerPage));
          const start = (this.currentPage - 1) * this.itemPerPage;
          const end = this.currentPage * this.itemPerPage;
          this.products = products.slice(start, end);
        
      },
      error: (error) => {
        this.showMessage(error?.error?.message || error?.message || "Unable to get products" + error);
      }
    });
    
  }

  // Navigate to add product page
  navigateToAddProduct(): void {
    this.router.navigate([`/add-product`]);
  }
  // Navigate to edit product page
  navigateToEditProduct(productId: string): void {
    this.router.navigate([`/edit-product/${productId}`]);
  }


  handleProductDelete(productId: string): void {
    if (window.confirm("Are you sure you want to delete this product?")) {
      this.apiService.deleteProduct(productId).subscribe({
        next: (res) => {
          this.showMessage(res?.message || "Product deleted successfully");
          this.fetchProducts();
        },
        error: (error) => {
          const raw = (error?.error?.message || error?.message || '').toString().toLowerCase();
          if (raw.includes('foreign key constraint') || raw.includes('cannot delete or update a parent row')) {
            this.showMessage('Cannot delete: this product has related transactions. Delete those transactions first or archive the product instead.');
          } else {
            this.showMessage(error?.error?.message || error?.message || 'Unable to delete product');
          }
        }
      });
    }
  }

  onPageChange(page: number) {
    this.currentPage = page;
    this.fetchProducts();
  }




  showMessage(msg: string) {
    this.message = msg;
    setTimeout(() => {
      this.message = '';
    }, 4000);
  }
  

}
