'use client';
"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = LoginPage;
const react_1 = require("react");
const navigation_1 = require("next/navigation");
const auth_context_1 = require("@/lib/auth-context");
const Button_1 = __importDefault(require("@/components/ui/Button"));
const Card_1 = __importStar(require("@/components/ui/Card"));
const lucide_react_1 = require("lucide-react");
const client_layout_1 = __importDefault(require("@/app/client-layout"));
function LoginContent() {
    const [email, setEmail] = (0, react_1.useState)('manager@tenant.com');
    const [password, setPassword] = (0, react_1.useState)('password123');
    const [isLoading, setIsLoading] = (0, react_1.useState)(false);
    const [error, setError] = (0, react_1.useState)('');
    const { login, isAuthenticated } = (0, auth_context_1.useAuth)();
    const router = (0, navigation_1.useRouter)();
    // Redirect if already authenticated
    if (isAuthenticated) {
        router.push('/dashboard');
        return null;
    }
    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');
        try {
            await login({ email, password });
            // Redirect to tenant-specific dashboard or root
            router.push('/');
        }
        catch (err) {
            setError(err.message || 'Login failed. Please try again.');
        }
        finally {
            setIsLoading(false);
        }
    };
    return (<div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center bg-blue-600 text-white p-3 rounded-lg mb-4">
            <lucide_react_1.Package size={40}/>
          </div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
            Tenant Stamp
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Account Manager Dashboard
          </p>
        </div>

        <Card_1.default>
          <Card_1.CardHeader>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 text-center">
              Sign in to your account
            </h2>
          </Card_1.CardHeader>
          <Card_1.CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (<div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-800 dark:text-red-200 px-4 py-3 rounded-lg text-sm">
                  {error}
                </div>)}

              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Email
                </label>
                <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent touch-target" placeholder="manager@tenant.com" disabled={isLoading}/>
              </div>

              <div>
                <label htmlFor="password" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Password
                </label>
                <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent touch-target" placeholder="••••••••••" disabled={isLoading}/>
              </div>

              <Button_1.default type="submit" fullWidth size="lg" isLoading={isLoading} className="mt-6 touch-target">
                {isLoading ? 'Signing in...' : 'Sign In'}
              </Button_1.default>
            </form>
          </Card_1.CardContent>
        </Card_1.default>

        <p className="text-center text-sm text-gray-600 dark:text-gray-400 mt-6">
          <a href="#" className="text-blue-600 dark:text-blue-400 hover:underline">
            Forgot your password?
          </a>
        </p>

        <div className="mt-8 text-center text-xs text-gray-500 dark:text-gray-500">
          <p>Mock Login Credentials (MVP only):</p>
          <p>Email: manager@tenant.com</p>
          <p>Password: password123</p>
        </div>
      </div>
    </div>);
}
function LoginPage() {
    return (<client_layout_1.default>
      <LoginContent />
    </client_layout_1.default>);
}
//# sourceMappingURL=page.js.map