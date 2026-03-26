import { Outlet } from "react-router";
import { Toaster } from "@/components/ui/sonner";
import { Header } from '@/components/header';

export function Layout() {
  return (
    <div className="flex flex-col items-center">
      <Toaster position="top-center" />
      <Header />
      <main className="w-full p-5 max-w-6xl">
        <Outlet />
      </main>
    </div>
  );
}
