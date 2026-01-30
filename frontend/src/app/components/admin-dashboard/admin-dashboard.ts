import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ContactService } from '../../services/contact';
import { Auth } from '../../services/auth';
import { Contact } from '../../models/contact';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-dashboard.html',
  styleUrls: ['./admin-dashboard.css']
})
export class AdminDashboardComponent implements OnInit {

  contacts: Contact[] = [];
  // filteredContacts and paginatedContacts are no longer needed for server-side pagination

  loading = false;
  successMessage = '';
  errorMessage = '';

  searchTerm = '';

  currentPage = 1;
  itemsPerPage = 10;
  totalRecords = 0;
  totalPages = 0;

  sortBy: 'name' | 'created_at' = 'created_at';
  sortOrder: 'asc' | 'desc' = 'desc';

  constructor(
    private contactService: ContactService,
    public authService: Auth
  ) { }

  ngOnInit(): void {
    this.loadContacts();
  }

  loadContacts(): void {
    this.loading = true;

    this.contactService.getPaginatedContacts(
      this.currentPage,
      this.itemsPerPage,
      this.searchTerm,
      this.sortBy,
      this.sortOrder
    ).subscribe({
      next: (res) => {
        if (res.success) {
          this.contacts = res.contacts || [];
          this.totalRecords = res.total || 0;
          this.totalPages = Math.ceil(this.totalRecords / this.itemsPerPage);
        }
        this.loading = false;
      },
      error: () => {
        this.errorMessage = 'Failed to load contacts';
        this.loading = false;
      }
    });
  }

  onSearch(): void {
    this.currentPage = 1;
    this.loadContacts();
  }

  changePage(page: number): void {
    if (page < 1 || page > this.totalPages) return;
    this.currentPage = page;
    this.loadContacts();
  }

  deleteContact(id: number): void {
    if (!confirm('Are you sure you want to delete this contact?')) return;

    this.contactService.deleteContact(id).subscribe({
      next: res => {
        if (res.success) {
          this.successMessage = 'Contact deleted successfully';
          this.loadContacts(); // Reload current page
          setTimeout(() => this.successMessage = '', 3000);
        }
      },
      error: () => {
        this.errorMessage = 'Delete failed';
        setTimeout(() => this.errorMessage = '', 3000);
      }
    });
  }

  logout(): void {
    this.authService.logout();
  }
}
