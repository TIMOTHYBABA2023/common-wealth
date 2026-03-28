import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { AuthResponse, UserResponse, RoleType } from '../types';
import { authApi } from '../api/services';

interface AuthState {
  user: UserResponse | null;
  token: string | null;
  roles: RoleType[];
  activeRole: RoleType | null;
  isAuthenticated: boolean;
  login: (usernameOrEmail: string, password: string) => Promise<void>;
  logout: () => void;
  setAuth: (auth: AuthResponse) => void;
  setActiveRole: (role: RoleType | null) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      roles: [],
      activeRole: null,
      isAuthenticated: false,

      login: async (usernameOrEmail, password) => {
        const payload = usernameOrEmail.includes('@')
          ? { email: usernameOrEmail, password }
          : { username: usernameOrEmail, password };

        const auth = await authApi.login(payload); // ✅ AuthResponse

        const user: UserResponse = {
          id: auth.userId,
          userName: auth.email.split('@')[0],
          email: auth.email,
          fullName: `${auth.firstname} ${auth.lastname}`.trim(),
          enabled: true,
          createdAt: new Date().toISOString(),
        };

        const roleArray = Array.from(auth.roles) as RoleType[];

        set({
          user,
          token: auth.token,
          roles: roleArray,
          activeRole: roleArray.length > 0 ? roleArray[0] : null,
          isAuthenticated: true,
        });
        localStorage.setItem('accessToken', auth.token);
      },

      logout: () => {
        localStorage.removeItem('accessToken');
        set({
          user: null,
          token: null,
          roles: [],
          activeRole: null,
          isAuthenticated: false,
        });
      },

      setAuth: (auth) => {
        const user: UserResponse = {
          id: auth.userId,
          userName: auth.email.split('@')[0],
          email: auth.email,
          fullName: `${auth.firstname} ${auth.lastname}`.trim(),
          enabled: true,
          createdAt: new Date().toISOString(),
        };
        const roleArray = Array.from(auth.roles) as RoleType[];
        set({
          user,
          token: auth.token,
          roles: roleArray,
          activeRole: roleArray.length > 0 ? roleArray[0] : null,
          isAuthenticated: true,
        });
        localStorage.setItem('accessToken', auth.token);
      },

      setActiveRole: (role) => set({ activeRole: role }),
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        roles: state.roles,
        activeRole: state.activeRole,
        isAuthenticated: state.isAuthenticated,
      }),
    },
  ),
);
