import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../service/api';

interface Category {
  id: number;
  name: string;
}
@Component({
  selector: 'app-category',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './category.html',
  styleUrls: ['./category.css']
})
export class CategoryComponent implements OnInit{

 categories: Category[] = [];
  categoryName:string = '';
  message: string = '';
  isEditing:boolean = false;
  editingCategoryId:number | null = null;

  constructor(private apiService: ApiService){}

  ngOnInit(): void {
    this.getCategories();
  }

  // UI helpers for permissions
  canManage(): boolean {
    // If the backend restricts edit/delete to ADMIN only, use isStrictAdmin.
    // If MANAGER should also manage, switch to isAdmin().
    return this.apiService.isStrictAdmin();
  }

  //GET ALL CATEGORIES
  getCategories():void{
    this.apiService.getAllCategories().subscribe({
      next:(res:any) =>{
        if (res.status === 200) {
          this.categories = res.categories;
        }
      },
      error:(error) =>{
        this.showMessage(error?.error?.message || error?.message || "Unable to get all categories" + error)
      }
    })
  }


  //ADD A NEW CATEGORY
  addCategory():void{
    if (!this.categoryName) {
      this.showMessage("Category name is required");
      return;
    }
    this.apiService.createCategory({name:this.categoryName}).subscribe({
      next:(res:any) =>{
        if (res.status === 200) {
          this.showMessage("Category added successfully")
          this.categoryName = '';
          this.getCategories();
        }
      },
      error:(error) =>{
        this.showMessage(error?.error?.message || error?.message || "Unable to save category" + error)
      }
    })
  }





  // EDIT CATEGORY
  editCategory():void{
    if (!this.canManage()) {
      this.showMessage('Access denied: You do not have permission to edit categories.');
      return;
    }
    if (!this.editingCategoryId || !this.categoryName) {
      return;
    }
    this.apiService.updateCategory(this.editingCategoryId, {name:this.categoryName}).subscribe({
      next:(res:any) =>{
        if (res.status === 200) {
          this.showMessage("Category updated successfully")
          this.categoryName = '';
          this.isEditing = false;
          this.getCategories();
        }
      },
      error:(error) =>{
        this.showMessage(error?.error?.message || error?.message || "Unable to edit category" + error)
      }
    })
  }

  //set the category to edit
  handleEditCategory(category:Category):void{
    this.isEditing = true;
    this.editingCategoryId = category.id;
    this.categoryName = category.name
  }

  //Delete a caetgory
  handleDeleteCategory(caetgoryId: number):void{
    if (!this.canManage()) {
      this.showMessage('Access denied: You do not have permission to delete categories.');
      return;
    }
    if (window.confirm("Are you sure you want to delete this categoy?")) {
      this.apiService.deleteCategory(caetgoryId).subscribe({
        next:(res:any) =>{
          if (res.status === 200) {
            this.showMessage("Category deleted successfully")
            this.getCategories(); //reload the category
          }
        },
        error:(error) =>{
          this.showMessage(error?.error?.message || error?.message || "Unable to Delete category" + error)
        }
      })
    }
  }

  showMessage(msg: string) {
    this.message = msg;
    setTimeout(() => {
      this.message = '';
    }, 4000);
  }

} 
