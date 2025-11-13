import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ApiService } from '../service/api';
import { Router } from '@angular/router';

@Component({
  selector: 'app-supplier',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './supplier.html',
  styleUrls: ['./supplier.css']
})
export class Supplier implements OnInit {

  constructor(private apiService: ApiService, private router: Router) {}
  suppliers: any[] = [];
  message: string = '';

  ngOnInit(): void {
    this.getSuppliers();
  }

  getSuppliers(): void {
    this.apiService.getAllSuppliers().subscribe({
      next: (res: any) => {
        if (res.status === 200) {
          this.suppliers = res.suppliers;
        }else{
          this.showMessage(res?.message || "Unable to get suppliers");
        }
      },
      error: (error) => {
        this.showMessage(error?.error?.message || error?.message || "Unable to get suppliers" + error);
      }
    });
  }

  // Navigate to add supplier page
  addSupplier(): void {
    this.router.navigate([`/add-supplier`]);
  }

  // Navigate to edit supplier page
  editSupplier(supplierId: string): void {
    this.router.navigate([`/edit-supplier/${supplierId}`]);
  }

  handleDeleteSupplier(supplierId: string): void {
    if (window.confirm("Are you sure you want to delete this supplier?")) {
      this.apiService.deleteSupplier(supplierId).subscribe({
        next: (res: any) => {
          if (res.status === 200) {
            this.showMessage("Supplier deleted successfully");
            this.getSuppliers();
          } else {
            this.showMessage(res?.message || "Unable to delete supplier");
          }
        },
        error: (error) => {
          this.showMessage(error?.error?.message || error?.message || "Unable to delete supplier" + error);
        }
      });
    }
  }

  showMessage(msg: string) {
    this.message = msg;
    setTimeout(() => {
      this.message = '';
    }, 4000);
  }

}
