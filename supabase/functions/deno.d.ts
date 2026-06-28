// Deno type declarations for Supabase Edge Functions.
// This file eliminates "Cannot find name 'Deno'" errors in VS Code
// without requiring the Deno extension to be installed.

declare namespace Deno {
  function serve(handler: (req: Request) => Response | Promise<Response>): void;

  const env: {
    get(key: string): string | undefined;
    set(key: string, value: string): void;
  };
}
