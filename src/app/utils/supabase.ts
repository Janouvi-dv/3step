// Supabase mock — all auth is handled locally
const noOp = async () => ({ data: { session: null }, error: null });

export const supabase = {
  auth: {
    getSession: noOp,
    signInWithOAuth: async () => ({ error: null }),
    signOut: async () => {},
    onAuthStateChange: (_callback: unknown) => ({
      data: { subscription: { unsubscribe: () => {} } },
    }),
  },
} as any;
