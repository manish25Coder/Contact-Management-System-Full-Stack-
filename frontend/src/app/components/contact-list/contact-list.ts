import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ContactService } from '../../services/contact';
import { Auth } from '../../services/auth';
import { Contact } from '../../models/contact';

@Component({
  selector: 'app-contact-list',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './contact-list.html',
  styleUrls: ['./contact-list.css'],
})
export class ContactListComponent implements OnInit {
  contacts: Contact[] = [];

  currentPage: number = 1;
  limit: number = 10;
  totalRecords: number = 0;
  totalPages: number = 0;


  contactForm: FormGroup;
  searchTerm = '';
  loading = false;
  showModal = false;
  isEditMode = false;
  editingContactId: number | null = null;
  errorMessage = '';
  successMessage = '';
  sortBy: 'name' | 'created_at' = 'created_at';
  sortOrder: 'asc' | 'desc' = 'desc';

  constructor(
    private contactService: ContactService,
    public authService: Auth,
    private fb: FormBuilder
  ) {
    this.contactForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2), Validators.pattern(/^[A-Za-z ]+$/)]],
      phone: ['', [Validators.required, Validators.pattern(/^[6-9]\d{9}$/)]],
      email: ['', [Validators.required, Validators.pattern(/^[a-zA-Z0-9._%+-]+@gmail\.com$/)]],
      address: ['', [Validators.pattern(/^[A-Za-z0-9\s,.-]*$/)]]
    });
  }

  ngOnInit(): void {
    this.loadContacts();
  }

  get f() {
    return this.contactForm.controls;
  }

  get isAdmin(): boolean {
    return this.authService.isAdmin;
  }

  get endRecord(): number {
    return Math.min(this.currentPage * this.limit, this.totalRecords);
  }


  loadContacts(): void {
    this.loading = true;

    this.contactService.getPaginatedContacts(
      this.currentPage,
      this.limit,
      this.searchTerm,
      this.sortBy,
      this.sortOrder
    ).subscribe({
      next: (res) => {
        if (res.success) {
          this.contacts = res.contacts || [];
          this.totalRecords = res.total || 0;
          this.totalPages = Math.ceil(this.totalRecords / this.limit);
        }
        this.loading = false;
      },
      error: () => {
        this.showError('Failed to load contacts');
        this.loading = false;
      }
    });
  }


  
  onSearch(): void {
    this.currentPage = 1;
    this.loadContacts();
  }


  

  onSort(field: 'name' | 'created_at'): void {
    if (this.sortBy === field) {
      this.sortOrder = this.sortOrder === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortBy = field;
      this.sortOrder = 'asc';
    }

    this.loadContacts();
  }


  openAddModal(): void {
    this.isEditMode = false;
    this.contactForm.reset();
    this.showModal = true;
    this.errorMessage = '';
  }

  openEditModal(contact: Contact): void {
    this.isEditMode = true;
    this.editingContactId = contact.id!;
    this.contactForm.patchValue(contact);
    this.showModal = true;
    this.errorMessage = '';
  }

  closeModal(): void {
    this.showModal = false;
    this.contactForm.reset();
    this.isEditMode = false;
    this.editingContactId = null;
  }

  onSubmit(): void {
    if (this.contactForm.invalid) {
      return;
    }

    this.loading = true;
    const contactData = this.contactForm.value;

    const operation = this.isEditMode
      ? this.contactService.updateContact(this.editingContactId!, contactData)
      : this.contactService.createContact(contactData);

    operation.subscribe({
      next: (response) => {
        if (response.success) {
          this.showSuccess(this.isEditMode ? 'Contact updated successfully!' : 'Contact added successfully!');
          this.loadContacts();
          this.closeModal();
        }
        this.loading = false;
      },
      error: (error) => {
        this.errorMessage = error.error?.message || 'Operation failed';
        this.loading = false;
      }
    });
  }

  deleteContact(id: number): void {
    if (!confirm('Are you sure you want to delete this contact?')) {
      return;
    }

    this.contactService.deleteContact(id).subscribe({
      next: (response) => {
        if (response.success) {
          this.showSuccess('Contact deleted successfully!');
          this.loadContacts();
        }
      },
      error: (error) => {
        this.showError('Failed to delete contact');
      }
    });
  }


  allowOnlyLetters(event: KeyboardEvent): boolean {
    const char = event.key;
    if (!/^[A-Za-z ]$/.test(char)) {
      event.preventDefault();
      return false;
    }
    return true;
  }

  onAddressPaste(event: ClipboardEvent): void {
    const pastedText = event.clipboardData?.getData('text') || '';

    // SQL keyword detection (case-insensitive)
    const sqlRegex = /\b(select|insert|update|delete|drop|truncate|from|where|\*)\b/i;

    if (sqlRegex.test(pastedText)) {
      event.preventDefault();
      this.showError('Invalid content detected in address');
    }
  }


  nextPage(): void {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
      this.loadContacts();
    }
  }

  prevPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.loadContacts();
    }
  }



  logout(): void {
    this.authService.logout();
  }

  private showSuccess(message: string): void {
    this.successMessage = message;
    setTimeout(() => this.successMessage = '', 3000);
  }

  private showError(message: string): void {
    this.errorMessage = message;
    setTimeout(() => this.errorMessage = '', 3000);
  }

  canDeactivate(): boolean {
    if (this.showModal && this.contactForm.dirty) {
      const confirmLeave = confirm(
        'Are you sure you want to leave? Unsaved contact data will be lost.'
      );

      if (confirmLeave) {
        this.closeModal();
        history.pushState(null, '', '/contacts');
        return false;
      }

      return false;
    }

    return true;
  }


}

