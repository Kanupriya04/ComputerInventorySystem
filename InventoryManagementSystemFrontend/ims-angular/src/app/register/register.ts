import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ApiService } from '../service/api';
import { firstValueFrom } from 'rxjs';


@Component({
  selector: 'app-register',
  standalone: true,
  imports: [FormsModule, CommonModule, RouterLink],
  templateUrl: './register.html',
  styleUrls: ['./register.css']
})

export class RegisterComponent {

  constructor(private apiService: ApiService, private router: Router) { }

  formdata: any = {
    name: '',
    email: '',
    phoneNumber: '',
    password: '',
    role: 'MANAGER' // backend accepts [MANAGER, ADMIN]
  };

  message: string | null = null;

  async handleSubmit() {
      if(!this.formdata.name || !this.formdata.email || !this.formdata.phoneNumber || !this.formdata.password) {
        this.message = "All fields are required.";
        return;
      }

      try {
  // Ensure role matches backend enum values
  const payload = { ...this.formdata, role: this.formdata.role || 'MANAGER' };
        const response: any= await firstValueFrom(this.apiService.registerUser(payload));
        if(response.status === 200) {
          this.showMessage(response.message);
          this.router.navigate(['/login']);
        } 

      } catch (error:any) {
        console.error('Error registering user:', error);
        this.showMessage(error?.error?.message || error?.message||"Registration failed. Please try again."+error);
      }
  }
  showMessage(msg: string) {
    this.message = msg;
    setTimeout(() => {
      this.message = null;
    }, 4000);
  }


}
