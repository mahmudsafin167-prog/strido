"use client";

import { ThemeProvider } from "@/lib/themeContext";

export function Providers({ children }: { children: React.ReactNode }) {
    return <ThemeProvider>{children}</ThemeProvider>;
}
