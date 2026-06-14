export interface User {
  id: string;
  username: string;
  email: string;
  passwordHash?: string;
  roleId: string;
  roleName: string; // This matches the backend DTO
  role?: Role;
}

export interface LogAssignment {
  id: string;
  logId: string;
  assignedToUserId: string;
  assignedToUsername: string;
  assignedByUserId: string;
  assignedByUsername: string;
  assignedAt: string;
}

export interface Role {
  id: string;
  name: string;
}

export interface Application {
  id: string;
  name: string;
  description: string;
  url: string;
  isActive: boolean;
  lastSeen?: string;
  logs?: Log[];
}

export interface Log {
  id: string;
  appId: string;
  message: string;
  level: string;
  timestamp: string;
  userId: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

// CQRS Models
export interface Command<T = any> {
  entity: T;
}

export interface Query {
  id?: string;
  filters?: Record<string, any>;
  page?: number;
  pageSize?: number;
}
