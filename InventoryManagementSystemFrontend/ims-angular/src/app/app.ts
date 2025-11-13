import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component } from '@angular/core';
import { RouterOutlet, RouterLink, Router } from '@angular/router';
import { ApiService } from './service/api';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, CommonModule],
  templateUrl: './app.html',
  styleUrls: ['./app.css']
})
export class App {
  title = 'ims';

  constructor(private apiService: ApiService, 
    private router: Router,
     private cdr: ChangeDetectorRef) { }

  isAuth():boolean {
    // Implement your authentication logic here
    

    return this.apiService.isAuthenticated();
  }

  isAdmin():boolean {
    // Implement your admin check logic here
    return this.apiService.isAdmin();
  }

  logout():void {
    // Implement your logout logic here
    this.apiService.logout();
    this.router.navigate(['/login']);
    this.cdr.detectChanges();
  }

}