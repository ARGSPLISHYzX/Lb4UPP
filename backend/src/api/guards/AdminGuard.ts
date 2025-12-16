import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Observable } from 'rxjs';

@Injectable()
export class AdminGuard implements CanActivate {
  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    const request = context.switchToHttp().getRequest();
    
    // Check if user exists and has admin role
    if (!request.user) {
      return false;
    }
    
    // Check if user has admin role
    const isAdmin = request.user.role === 'admin';
    
    if (!isAdmin) {
      // Optionally, you can set a specific response for unauthorized access
      if (request.res) {
        request.response = {
          statusCode: 403,
          message: 'Access denied. Admin role required.',
        };
      }
    }
    
    return isAdmin;
  }
}