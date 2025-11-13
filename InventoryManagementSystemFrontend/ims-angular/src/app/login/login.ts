import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ApiService } from '../service/api';
import { firstValueFrom } from 'rxjs';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, CommonModule, RouterLink],
  templateUrl: './login.html',
  styleUrls: ['./login.css']
})
export class LoginComponent {

  constructor(private apiService: ApiService, private router: Router, private route: ActivatedRoute) { }

  formdata: any = {
    email: '',
    password: ''
  };

  message: string | null = null;

  async handleSubmit() {
      // Validate only the fields present on the login form
      if(!this.formdata.email || !this.formdata.password) {
        this.message = "Email and password are required.";
        return;
      }

      try {
        // Send only credentials; backend will determine role and return it
        const payload = { email: this.formdata.email, password: this.formdata.password };
        const response: any= await firstValueFrom(this.apiService.loginUser(payload));
        // Consider success if backend returns status 200 or provides a token
        if(response?.status === 200 || response?.token) {
          this.showMessage(response.message);
          this.apiService.encryptAndSaveToStorage("token", response.token);
          this.apiService.encryptAndSaveToStorage("role", response.role);
          const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl') || '/dashboard';
          this.router.navigate([returnUrl]);
        }

      } catch (error:any) {
        console.error('Error logging in:', error);
        this.showMessage(error?.error?.message || error?.message || "Login failed. Please try again.");
      }
  }
  showMessage(msg: string) {
    this.message = msg;
    setTimeout(() => {
      this.message = null;
    }, 4000);
  }

}
