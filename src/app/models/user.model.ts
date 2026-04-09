export interface User {
  id: number;
  username: string;
  email: string;
  firstName?: string;
  lastName?: string;
  sex?: string;
  address?: string;
  postalCode?: string;
  city?: string;
  country?: string;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  password: string;
  email: string;
}