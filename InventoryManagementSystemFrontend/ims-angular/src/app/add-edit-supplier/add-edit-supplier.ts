import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ApiService } from '../service/api';

@Component({
  selector: 'app-add-edit-supplier',
  standalone: true,
  imports: [FormsModule, CommonModule, RouterLink],
  templateUrl: './add-edit-supplier.html',
  styleUrls: ['./add-edit-supplier.css']
})
export class AddEditSupplier implements OnInit {

  constructor(private apiService: ApiService, private router: Router) { }
  message:string = '';
  isEditing: boolean = false;
  supplierId: string | null = null;

  formdata: any = {
    name: '',
    address: '',  
  }

  ngOnInit(): void {
    // Extract supplier ID from URL if present
    this.supplierId= this.router.url.split('/')[2]; 
    if (this.supplierId) {
      this.isEditing = true;
      this.fetchSupplier();
    }
  }

  fetchSupplier() {
    this.apiService.getSupplierById(this.supplierId!).subscribe({
      next: (res:any) => {
        if (res.status === 200) {
        this.formdata = {
          name: res.supplier.name,
          address: res.supplier.address,
        }
      }
      },
      error: (err) => {
        this.showMessage(err?.error?.message || err?.message || "Unable to fetch supplier details" + err);
      }
    });
  }

  showMessage(message: string) {
    this.message = message;
  }

  //prepare data for submission

  handleSubmit() {
    if (!this.formdata.name || !this.formdata.address) {
      this.showMessage("All fields are required");
      return;
    }
    const supplierData = {
      name: this.formdata.name,
      address: this.formdata.address,
    };
    // You can now use supplierData for submission logic here

    if (this.isEditing) {
      this.apiService.updateSupplier(this.supplierId!, supplierData).subscribe({
        next: (res: any) => {
          if (res.status === 200) {
            this.showMessage("Supplier updated successfully");
            this.router.navigate(['/supplier']);
          } 
        },
        error: (err) => {
          this.showMessage(err?.error?.message || err?.message || "Unable to update supplier");
        }
      });
    } else {
      this.apiService.addSupplier(supplierData).subscribe({
        next: (res:any) => {
          if (res.status === 201 || res.status === 200) {
            this.showMessage("Supplier added successfully");
            this.router.navigate(['/supplier']);
          } 
        },
        error: (err) => {
          this.showMessage(err?.error?.message || err?.message || "Unable to add supplier");
        }
      });
    }
  }

}
