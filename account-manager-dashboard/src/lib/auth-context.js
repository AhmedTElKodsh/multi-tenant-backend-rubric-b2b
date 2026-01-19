'use client';
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthProvider = AuthProvider;
exports.useAuth = useAuth;
const react_1 = require("react");
const api_client_1 = require("@/lib/api-client");
const AuthContext = (0, react_1.createContext)(undefined);
function AuthProvider({ children }) {
    const [user, setUser] = (0, react_1.useState)(null);
    const [token, setAuthToken] = (0, react_1.useState)(null);
    const [isLoading, setIsLoading] = (0, react_1.useState)(true);
    // Check for existing token on mount
    (0, react_1.useEffect)(() => {
        const checkAuth = () => {
            try {
                const storedToken = api_client_1.api.getToken();
                if (storedToken) {
                    setAuthToken(storedToken);
                    // In production, validate token with backend
                    // For MVP, we'll decode JWT or call user profile endpoint
                    const userData = decodeJWT(storedToken);
                    setUser(userData);
                }
            }
            catch (error) {
                console.error('Auth check failed:', error);
                api_client_1.api.removeToken();
            }
            finally {
                setIsLoading(false);
            }
        };
        checkAuth();
    }, []);
    // Simple JWT decoder for MVP (use JWT library in production)
    const decodeJWT = (token) => {
        try {
            const base64Url = token.split('.')[1];
            const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
            const jsonPayload = decodeURIComponent(atob(base64)
                .split('')
                .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
                .join(''));
            const payload = JSON.parse(jsonPayload);
            return {
                id: payload.sub || payload.id || '',
                email: payload.email || '',
                name: payload.name || '',
                role: payload.role || 'Account Manager',
                tenant_id: payload.tenant_id || '',
            };
        }
        catch (error) {
            console.error('JWT decode error:', error);
            return null;
        }
    };
    const login = async (credentials) => {
        try {
            setIsLoading(true);
            // Call backend login API
            const response = await api_client_1.api.post('/auth/login', credentials);
            const { user: userData, token: authToken } = response;
            // Store token
            setAuthToken(authToken);
            api_client_1.api.setToken(authToken);
            setUser(userData);
        }
        catch (error) {
            console.error('Login failed:', error);
            throw error;
        }
        finally {
            setIsLoading(false);
        }
    };
    const logout = async () => {
        try {
            // Call backend logout API if needed
            await api_client_1.api.post('/auth/logout');
        }
        catch (error) {
            console.error('Logout error:', error);
        }
        finally {
            // Clear local state
            setAuthToken(null);
            setUser(null);
            api_client_1.api.removeToken();
            // Redirect to login
            if (typeof window !== 'undefined') {
                window.location.href = '/login';
            }
        }
    };
    const value = {
        user,
        isLoading,
        isAuthenticated: !!user && !!token,
        login,
        logout,
        token,
    };
    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
function useAuth() {
    const context = (0, react_1.useContext)(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
//# sourceMappingURL=auth-context.js.map