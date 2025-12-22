import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, Router, RouterStateSnapshot, UrlTree } from '@angular/router';
import { map, Observable, take } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { ROUTE_PERMISSIONS } from '../utils/constants';

@Injectable({
  providedIn: 'root'
})
export class RoleGuard implements CanActivate {
  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
    
    return this.authService.currentUser$.pipe(
      take(1),
      map(user => {
        if (!user) {
          return this.router.createUrlTree(['/auth/login']);
        }

        const requiredRoles = this.getRequiredRoles(route);
        
        if (requiredRoles.length === 0) {
          return true;
        }

        if (user.hasAnyRole(requiredRoles)) {
          return true;
        }

        // User doesn't have required role, redirect to unauthorized or dashboard
        return this.router.createUrlTree(['/unauthorized']);
      })
    );
  }

  private getRequiredRoles(route: ActivatedRouteSnapshot): string[] {
    let roles: string[] = [];

    // Check route data
    if (route.data['roles']) {
      roles = route.data['roles'];
    }

    // Check route path in permissions
    const path = route.routeConfig?.path;
    if (path && ROUTE_PERMISSIONS[path as keyof typeof ROUTE_PERMISSIONS]) {
      roles = ROUTE_PERMISSIONS[path as keyof typeof ROUTE_PERMISSIONS];
    }

    return roles;
  }
}