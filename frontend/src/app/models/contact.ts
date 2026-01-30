export interface Contact {
  id?: number;
  user_id?: number;
  name: string;
  phone: string;
  email: string;
  address?: string;
  created_at?: Date;
  user_name?: string;
  user_email?: string;
}

export interface ContactResponse {
  success: boolean;
  message?: string;
  contacts?: Contact[];
  contact?: Contact;
  total?: number;
  data?: Contact[];
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}