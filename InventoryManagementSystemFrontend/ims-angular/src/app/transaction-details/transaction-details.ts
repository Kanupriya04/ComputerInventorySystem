import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../service/api';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
  selector: 'app-transaction-details',
  standalone: true,
  imports: [CommonModule,FormsModule],
  templateUrl: './transaction-details.html',
  styleUrls: ['./transaction-details.css']
})
export class TransactionDetails implements OnInit {

  constructor(
    private apiService: ApiService,
    private route: ActivatedRoute,
    private router: Router

  ) { }

  transactionId:string | null ='';
  transaction:any=null;
  status:string='';
  message:string='';

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      this.transactionId = params['transactionId'];
      this.loadTransactionDetails();
    });
  }

  loadTransactionDetails(): void {
    if (this.transactionId) {
      this.apiService.getTransactionById(this.transactionId).subscribe({
        next:(res:any) =>{
          // Support both wrapped and direct payloads
          const tx = res?.transaction ?? res;
          if (tx) {
            this.transaction = tx;
            this.status = tx.status ?? this.status;
          } else {
            this.showMessage('Transaction not found');
          }
        },
        error: (err:any) => {
          this.showMessage(err?.error?.message || err?.message || "Unable to fetch transaction details");
        }
      });
    }
  }
  
  handleUpdateStatus(): void {
    if (this.transactionId && this.status) {
       this.apiService.updateTransaction(this.transactionId, this.status).subscribe({
        next:(res:any) =>{
          if (res.status === 200) {
            this.router.navigate(['/transaction']);
          }
        },
        error: (err:any) => {
          this.showMessage(err?.error?.message || err?.message || "Unable to update transaction status");
        }
      });
    }
  }

  showMessage(message: string) {
    this.message = message;
    setTimeout(() => {
      this.message = '';
    }, 4000);
  }

  navigateBack(): void {
    this.router.navigate(['/transaction']);
  }

}



    



