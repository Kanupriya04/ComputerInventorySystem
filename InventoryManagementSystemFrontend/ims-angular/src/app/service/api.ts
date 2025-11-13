import { EventEmitter, Injectable } from '@angular/core';
import CryptoJs from "crypto-js";
import { Observable } from 'rxjs';
import { HttpClient, HttpHeaders } from '@angular/common/http';
@Injectable({
  providedIn: 'root'
})

export class ApiService {
  private BASE_URL = '/api'; // Use dev proxy in Angular; configure target in proxy.conf.json

  private static ENCRYPTION_KEY = 'kanupriya-inventory-system-key'; // Use a secure key in production

  authStatusChanged = new EventEmitter<void>();

  constructor(private http: HttpClient) { }

  encryptAndSaveToStorage(key: string, value: string): void {
    const encryptedValue = CryptoJs.AES.encrypt(value, ApiService.ENCRYPTION_KEY).toString();
    localStorage.setItem(key, encryptedValue);
  }

  private getFromStorageAndDecrypt(key: string): any {
    try {
      const encryptedValue = localStorage.getItem(key);
      if (!encryptedValue) return null;

      const decryptedBytes = CryptoJs.AES.decrypt(encryptedValue, ApiService.ENCRYPTION_KEY).toString(CryptoJs.enc.Utf8);
      return decryptedBytes;
    } catch (error) {
      console.error('Error decrypting data from localStorage', error);
      return null;
    }
  }

  private clearAuth(): void {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
  }

  private getHeaders(): HttpHeaders {
    const token = this.getFromStorageAndDecrypt("token");
    return new HttpHeaders({
      Authorization: `Bearer ${token}`,
      Accept: 'application/json'
    });
  }


  logout(): void {
    this.clearAuth();
  }

  isAuthenticated(): boolean {
    const token = this.getFromStorageAndDecrypt("token");
    return !!token;
  }

  isAdmin(): boolean {
    const role = this.getFromStorageAndDecrypt("role");
    return role === "ADMIN" || role === "MANAGER";
  }

  getRole(): string | null {
    return this.getFromStorageAndDecrypt("role");
  }

  isStrictAdmin(): boolean {
    const role = this.getFromStorageAndDecrypt("role");
    return role === "ADMIN";
  }

  //Auth and User api methods

  registerUser(body: any): Observable<any> {
    return this.http.post(`${this.BASE_URL}/auth/register`, body);
  }

  loginUser(body: any): Observable<any> {
    return this.http.post(`${this.BASE_URL}/auth/login`, body);
  }

  getLoggedInUserInfo(): Observable<any> {
    // Use text response to avoid JSON parse errors when backend returns non-JSON bodies
    return this.http.get(`${this.BASE_URL}/users/current`, {
      headers: this.getHeaders(),
      responseType: 'text' as 'json'
    });
  }


  //Category EndPoints

  createCategory(body: any): Observable<any> {
    return this.http.post(`${this.BASE_URL}/category/add`, body, { headers: this.getHeaders() });
  }

  getAllCategories(): Observable<any> {
    return this.http.get(`${this.BASE_URL}/category/all`, { headers: this.getHeaders() });
  }

  getCategoryById(id: string): Observable<any> {
    return this.http.get(`${this.BASE_URL}/category/${id}`, { headers: this.getHeaders() });
  }

  updateCategory(id: number, body: any): Observable<any> {
    return this.http.put(`${this.BASE_URL}/category/update/${id}`, body, { headers: this.getHeaders() });
  }

  deleteCategory(id: number): Observable<any> {
    return this.http.delete(`${this.BASE_URL}/category/delete/${id}`, { headers: this.getHeaders() });
  }





  //Supplier EndPoints

  addSupplier(body: any): Observable<any> {
    return this.http.post(`${this.BASE_URL}/supplier/add`, body, { headers: this.getHeaders() });
  }

  getAllSuppliers(): Observable<any> {
    return this.http.get(`${this.BASE_URL}/supplier/all`, { headers: this.getHeaders() });
  }

  getSupplierById(id: string): Observable<any> {
    return this.http.get(`${this.BASE_URL}/supplier/${id}`, { headers: this.getHeaders() });
  }

  updateSupplier(id: string, body: any): Observable<any> {
    return this.http.put(`${this.BASE_URL}/supplier/update/${id}`, body, { headers: this.getHeaders() });
  }

  deleteSupplier(id: string): Observable<any> {
    return this.http.delete(`${this.BASE_URL}/supplier/delete/${id}`, { headers: this.getHeaders() });
  }


  //Product EndPoints

  addProduct(formData: any): Observable<any> {
    return this.http.post(`${this.BASE_URL}/products/add`, formData, { headers: this.getHeaders() });
  }

  updateProduct(formData: any): Observable<any> {
    return this.http.put(`${this.BASE_URL}/products/update`, formData, { headers: this.getHeaders() });
  }

 getAllProducts(): Observable<any> {
    return this.http.get(`${this.BASE_URL}/products/all`, {
      headers: this.getHeaders(),
    });
  }

  getProductById(id: string): Observable<any> {
    return this.http.get(`${this.BASE_URL}/products/${id}`, { headers: this.getHeaders() });
  }

  deleteProduct(id: string): Observable<any> {
    return this.http.delete(`${this.BASE_URL}/products/delete/${id}`, { headers: this.getHeaders() });
  }


  //Transaction EndPoints

  purchaseProduct(body: any): Observable<any> {

    return this.http.post(`${this.BASE_URL}/transactions/purchase`, body, { headers: this.getHeaders() });
  }

  sellProduct(body: any): Observable<any> {
    return this.http.post(`${this.BASE_URL}/transactions/sell`, body, { headers: this.getHeaders() });
  }

  getAllTransactions(searchText: string): Observable<any> {
    return this.http.get(`${this.BASE_URL}/transactions/all`, {
      params: { searchText: searchText },
      headers: this.getHeaders()
    });
  }

  getTransactionById(id: string): Observable<any> {
    return this.http.get(`${this.BASE_URL}/transactions/${id}`, { headers: this.getHeaders() });
  }

  updateTransaction(id: string, status: string): Observable<any> {
    return this.http.put(`${this.BASE_URL}/transactions/update/${id}`,
      JSON.stringify(status),
      { headers: this.getHeaders().set('Content-Type', 'application/json') });
  }

  getTransactionByMonthAndYear(month: number, year: number): Observable<any> {
    return this.http.get(`${this.BASE_URL}/transactions/by-month-year`, {
      params: { month: month, year: year },
      headers: this.getHeaders()
    });
  }


}


