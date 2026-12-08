/**
 * useRoleAccess Hook
 * Hook personalizado para controle de acesso baseado em roles
 * Segue princípios SOLID (Single Responsibility)
 */

import { useAuth } from '../context/AuthContext';

export type UserRole = 'admin' | 'user';

interface RoleAccessControl {
  isAdmin: boolean;
  isUser: boolean;
  hasRole: (role: UserRole | UserRole[]) => boolean;
  canAccess: (allowedRoles: UserRole[]) => boolean;
}

/**
 * Hook para controle de acesso baseado em roles
 *
 * @returns {RoleAccessControl} Objeto com funções de controle de acesso
 *
 * @example
 * const { isAdmin, canAccess } = useRoleAccess();
 *
 * if (isAdmin) {
 *   // Mostrar funcionalidade de admin
 * }
 *
 * if (canAccess(['admin', 'user'])) {
 *   // Permitir acesso
 * }
 */
export function useRoleAccess(): RoleAccessControl {
  const { user } = useAuth();

  const userRole = (user?.role?.toLowerCase() || 'user') as UserRole;

  const isAdmin = userRole === 'admin';
  const isUser = userRole === 'user';

  /**
   * Verifica se o usuário tem uma role específica
   */
  const hasRole = (role: UserRole | UserRole[]): boolean => {
    if (Array.isArray(role)) {
      return role.includes(userRole);
    }
    return userRole === role;
  };

  /**
   * Verifica se o usuário pode acessar baseado nas roles permitidas
   */
  const canAccess = (allowedRoles: UserRole[]): boolean => {
    return allowedRoles.includes(userRole);
  };

  return {
    isAdmin,
    isUser,
    hasRole,
    canAccess,
  };
}
