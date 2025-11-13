import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../service/api';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
  selector: 'app-add-edit-product',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './add-edit-product.html',
  styleUrl: './add-edit-product.css'
})
export class AddEditProduct implements OnInit, OnDestroy {

  constructor(
    private apiService: ApiService,
    private route: ActivatedRoute,
    private router: Router
  ) {}


  productId: string | null = null;
  isEditing: boolean = false;
  message: string = '';
  name: string = '';
  sku: string = '';
  categoryId: string = '';
  price: string = '';
  stockQuantity: string = '';
  description: string = '';
  imageFile: File | null = null;
  imageUrl: string = '';
  categories: any[] = [];
  private previewObjectUrl: string | null = null;
  
  ngOnInit() {
    // Initialization logic here
    this.productId = this.route.snapshot.paramMap.get('productId');
    this.fetchCategories();
    if (this.productId) {
      this.isEditing = true;
      this.fetchProductDetails(this.productId);
    }
  }


  fetchCategories():void {
    this.apiService.getAllCategories().subscribe({
      next:(res:any) =>{
        if (res.status === 200) {
          this.showMessage('Categories fetched successfully');
          this.categories = res.categories;
        }

      },
      error:(error) =>{
        this.showMessage(error?.error?.message || error?.message || "Unable to get all categories" + error)
      }
    })

  }




  fetchProductDetails(productId: string):void {
    if (!this.productId) return;

    this.apiService.getProductById(this.productId).subscribe({
      next:(res:any) =>{
        if (res.status === 200) {
          this.showMessage('Product fetched successfully');
          const product = res.product;
          this.name = product.name;
          this.sku = product.sku;
          this.categoryId = product.categoryId;
          this.price = product.price;
          this.stockQuantity = product.stockQuantity;
          this.description = product.description;
          this.imageUrl = product.imageUrl || '';
        }else{
          this.showMessage(res?.message || "Unable to get product details");
        }

      },
      error:(error) =>{
        this.showMessage(error?.error?.message || error?.message || "Unable to get product details" + error)
      }
    })

  }

  handleImageChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input?.files?.[0] || null;
    if (!file) { return; }
    // Validate allowed image types commonly supported by browsers
  const allowed = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif', 'image/bmp', 'image/svg+xml'];
    if (!allowed.includes(file.type)) {
      this.showMessage('Unsupported image type. Please choose JPG, JPEG, PNG, WEBP, GIF, BMP, or SVG. If you selected HEIC/HEIF from an iPhone, convert it to JPG/PNG first.');
      input.value = '';
      return;
    }
    this.imageFile = file;
    // Revoke previous preview URL to avoid leaks
    if (this.previewObjectUrl) {
      URL.revokeObjectURL(this.previewObjectUrl);
      this.previewObjectUrl = null;
    }
    this.previewObjectUrl = URL.createObjectURL(file);
    this.imageUrl = this.previewObjectUrl;
  }

  handleSubmit(): void {
    const formData = new FormData();
    formData.append("name", this.name);
    formData.append("sku", this.sku);
    formData.append("categoryId", this.categoryId);
    formData.append("price", this.price);
    formData.append("stockQuantity", this.stockQuantity);
    formData.append("description", this.description);

    if (this.imageFile) {
      formData.append("imageFile", this.imageFile);
    }

    if (this.isEditing) {
      formData.append("productId", this.productId!);
      this.apiService.updateProduct(formData).subscribe({
        next: (res: any) => {
          if (res.status === 200) {
            this.showMessage('Product updated successfully');
            this.router.navigate(['/product']);
          }
        },
        error: (error) => {
          this.showMessage(error?.error?.message || error?.message || "Unable to update product");
        }
      });
    } else {
      if (!this.imageFile) {
        this.showMessage('Please select a product image');
        return;
      }
      this.apiService.addProduct(formData).subscribe({
        next: (res: any) => {
          if (res.status === 200) {
            this.showMessage('Product added successfully');
          } this.router.navigate(['/product']);
        },
        error: (error) => {
          this.showMessage(error?.error?.message || error?.message || "Unable to add product");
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

  ngOnDestroy(): void {
    if (this.previewObjectUrl) {
      URL.revokeObjectURL(this.previewObjectUrl);
      this.previewObjectUrl = null;
    }
  }

  cancel(): void {
    this.router.navigate(['/product']);
  }

}
