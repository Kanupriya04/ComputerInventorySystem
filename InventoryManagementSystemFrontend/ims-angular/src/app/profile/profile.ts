import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ApiService } from '../service/api';

@Component({
  selector: 'app-profile',
  imports: [CommonModule],
  templateUrl: './profile.html',
  styleUrls: ['./profile.css']
})
export class Profile implements OnInit {
  constructor(private apiService: ApiService) { }
  user: any = null;
  // Precomputed initial to avoid template pipe issues
  userInitial: string = 'U';
  message: string = '';
  ngOnInit() {
    this.fetchUserInfo();
  }

  fetchUserInfo() {
    this.apiService.getLoggedInUserInfo().subscribe({
      next: (res: any) => {
        // When responseType is 'text', res may be a JSON string or plain text
        let data: any = res;
        if (typeof res === 'string') {
          try {
            data = JSON.parse(res);
          } catch {
            // If not JSON, try to extract key fields from the raw string (temporary workaround)
            const extracted = this.extractUserFromRaw(res);
            if (extracted) {
              this.user = extracted;
              this.userInitial = this.computeInitial(this.user?.name);
              return;
            }
            // Otherwise, show as message
            this.showMessage(res);
            return;
          }
        }
        // Support both wrapped ({ user: {...} }) and direct user objects
        this.user = data?.user ?? data ?? null;
        if (!this.user) {
          this.showMessage('No user information found.');
        } else {
          this.userInitial = this.computeInitial(this.user?.name);
        }
      },
      error: (error: any) => {
        this.showMessage(error?.error?.message || error?.message || "Unable to fetch user info: " + error);
      }
    });
  }

  // Temporary extractor to handle non-JSON recursive backend output
  private extractUserFromRaw(raw: string): any | null {
    const pick = (pattern: RegExp) => {
      const m = raw.match(pattern);
      return m && m[1] ? m[1] : null;
    };
    const name = pick(/"name"\s*:\s*"([^"]+)"/);
    const email = pick(/"email"\s*:\s*"([^"]+)"/);
    const phoneNumber = pick(/"phoneNumber"\s*:\s*"([^"]+)"/);
    const role = pick(/"role"\s*:\s*"([^"]+)"/);

    if (name || email || phoneNumber || role) {
      return { name, email, phoneNumber, role };
    }
    return null;
  }
  showMessage(message: string) {
    this.message = message;
    setTimeout(() => {
      this.message = '';
    }, 3000);
  }

  private computeInitial(name: string | null | undefined): string {
    const n = (name || '').trim();
    return n ? n.charAt(0).toUpperCase() : 'U';
  }
}

