import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Contact, ContactResponse } from '../models/contact';

@Injectable({
  providedIn: 'root'
})
export class ContactService {
  private apiUrl = `${environment.apiUrl}/contacts`;

  constructor(private http: HttpClient) {}

  getPaginatedContacts(
    page: number,
    limit: number,
    search: string,
    sortBy: string,
    sortOrder: string
  ): Observable<ContactResponse> {

    let params = new HttpParams()
      .set('page', page.toString())
      .set('limit', limit.toString())
      .set('sortBy', sortBy)
      .set('sortOrder', sortOrder);

    if (search) {
      params = params.set('search', search);
    }

    return this.http.get<ContactResponse>(this.apiUrl, { params });
  }

  getContacts(search?: string): Observable<ContactResponse> {
    let params = new HttpParams();
    if (search) {
      params = params.set('search', search);
    }
    return this.http.get<ContactResponse>(this.apiUrl, { params });
  }

  getAllContacts(): Observable<ContactResponse> {
    return this.http.get<ContactResponse>(`${this.apiUrl}/admin/all`);
  }

  getContactById(id: number): Observable<ContactResponse> {
    return this.http.get<ContactResponse>(`${this.apiUrl}/${id}`);
  }

  createContact(contact: Contact): Observable<ContactResponse> {
    return this.http.post<ContactResponse>(this.apiUrl, contact);
  }

  updateContact(id: number, contact: Contact): Observable<ContactResponse> {
    return this.http.put<ContactResponse>(`${this.apiUrl}/${id}`, contact);
  }

  deleteContact(id: number): Observable<ContactResponse> {
    return this.http.delete<ContactResponse>(`${this.apiUrl}/${id}`);
  }
}