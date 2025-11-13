import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../service/api';

@Component({
  selector: 'app-sell',
  imports: [CommonModule,FormsModule],
  templateUrl: './sell.html',
  styleUrl: './sell.css'
})
export class Sell implements OnInit {

  constructor(private apiService: ApiService) { }
  products: any[] = [];
  message: string = '';
  productId: string = '';
  quantity: number = 1;
  description: string = '';
  ngOnInit(): void {

    this.fetchProducts();
  }

  fetchProducts(): void {
    this.apiService.getAllProducts().subscribe({
      next: (res: any) => {
        if (res.status === 200) {
          this.products = res.products;
        }
      },
      error: (error) => {
         this.showMessage(error?.error?.message || error?.message || "Unable to fetch products") ;
      }
    });
  }

  //handle submit

  handleSubmit(): void {
    if (!this.productId || this.quantity <= 0) {
      this.showMessage("Please fill all required fields correctly");
      return;
    }

    const body = {
      productId: this.productId,
      quantity: this.quantity,
      description: this.description
    };

    this.apiService.sellProduct(body).subscribe({
      next: (res: any) => {
        if (res.status === 200) {
          this.showMessage(this.message = "Sale created successfully");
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
