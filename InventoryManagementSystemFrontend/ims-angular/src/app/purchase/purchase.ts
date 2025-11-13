import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../service/api';

@Component({
  selector: 'app-purchase',
  imports: [CommonModule, FormsModule],
  templateUrl: './purchase.html',
  styleUrl: './purchase.css'
})
export class Purchase implements OnInit {

  constructor(private apiService: ApiService) { }

  products: any[] = [];
  suppliers: any[] = []
  message: string = '';
  productId: string = '';
  supplierId: string = ''
  quantity: number = 1;
  description: string = '';
  ngOnInit(): void {

    this.fetchProductAndSuppliers();
  }

  fetchProductAndSuppliers(): void {
    this.apiService.getAllProducts().subscribe({
      next: (res: any) => {
        if (res.status === 200) {
          this.products = res.products;
        }
      },
      error: (error) => {
        this.showMessage(error?.error?.message || error?.message || "Unable to fetch products");
      }
    });

    this.apiService.getAllSuppliers().subscribe({
      next: (res: any) => {
        if (res.status === 200) {
          this.suppliers = res.suppliers;
        }
      },
      error: (error) => {
        this.showMessage(error?.error?.message || error?.message || "Unable to fetch suppliers");
      }
    });
  }

  //handle submit

  handleSubmit(): void {
    if (!this.productId || !this.supplierId || this.quantity <= 0) {
      this.showMessage("Please fill all required fields correctly");
      return;
    }

    const body = {
      productId: this.productId,
      supplierId: this.supplierId,
      quantity: this.quantity,
      description: this.description
    };

    this.apiService.purchaseProduct(body).subscribe({
      next: (res: any) => {
        if (res.status === 200) {
          this.showMessage(this.message = "Purchase created successfully");
          this.resetForm();

        }
      },
      error: (error) => {
        this.showMessage(error?.error?.message || error?.message || "Unable to create purchase");
      }
    });
  }

  resetForm(): void {
    this.productId = '';
    this.supplierId = '';
    this.quantity = 1;
    this.description = '';
  }

  showMessage(message: string) {
    this.message = message;
    setTimeout(() => {
      this.message = '';
    }, 4000);
  }

}
