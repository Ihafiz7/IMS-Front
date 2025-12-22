export class CurrentUser {
  id!: number;
  username!: string;
  email!: string;
  firstName?: string;
  lastName?: string;
  roles!: string[];
  token!: string;
  expiresAt!: Date;

  constructor(partial: Partial<CurrentUser>) {
    Object.assign(this, partial);
  }

  hasRole(role: string): boolean {
    return this.roles.includes(role);
  }

  hasAnyRole(roles: string[]): boolean {
    return roles.some(role => this.roles.includes(role));
  }

  isAdmin(): boolean {
    return this.hasAnyRole(['ADMIN', 'SUPER_ADMIN']);
  }

  isSuperAdmin(): boolean {
    return this.hasRole('SUPER_ADMIN');
  }

  isManager(): boolean {
    return this.hasAnyRole([
      'SALES_MANAGER',
      'PURCHASE_MANAGER', 
      'INVENTORY_MANAGER',
      'HR_MANAGER'
    ]);
  }

  isStaff(): boolean {
    return this.hasAnyRole([
      'SALES_STAFF',
      'PURCHASE_STAFF',
      'INVENTORY_STAFF'
    ]);
  }

  get displayName(): string {
    if (this.firstName && this.lastName) {
      return `${this.firstName} ${this.lastName}`;
    }
    return this.username;
  }

  get initials(): string {
    if (this.firstName && this.lastName) {
      return `${this.firstName.charAt(0)}${this.lastName.charAt(0)}`.toUpperCase();
    }
    return this.username.substring(0, 2).toUpperCase();
  }
}