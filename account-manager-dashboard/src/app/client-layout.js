'use client';
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = ClientLayout;
const auth_context_1 = require("@/lib/auth-context");
const react_query_1 = require("@tanstack/react-query");
// Create a client for React Query
const queryClient = new react_query_1.QueryClient({
    defaultOptions: {
        queries: {
            refetchOnWindowFocus: false,
            retry: 1,
        },
        mutations: {
            retry: 1,
        },
    },
});
function ClientLayout({ children, }) {
    return (<react_query_1.QueryClientProvider client={queryClient}>
      <auth_context_1.AuthProvider>
            {children}
          </auth_context_1.AuthProvider>
        </react_query_1.QueryClientProvider>);
}
//# sourceMappingURL=client-layout.js.map