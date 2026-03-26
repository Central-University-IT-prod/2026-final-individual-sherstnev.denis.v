import { createBrowserRouter, RouterProvider } from "react-router";
import { Layout } from "@/components/layout";
import { ThemeProvider } from "@/components/theme-provider";
import { TooltipProvider } from "@/components/ui/tooltip";
import Home from "@/pages/home";
import Game from "@/pages/game";
import Stats from '@/pages/stats';
import Questions from '@/pages/questions';

const router = createBrowserRouter([
    {
        path: "/",
        Component: Layout,
        children: [
            {
                index: true,
                Component: Home,
            },
            {
                path: "game",
                Component: Game,
            },
            {
                path: "stats",
                Component: Stats,
            },
            {
                path: "questions",
                Component: Questions,
            },
        ],
    },
]);

export function App() {
    return (
        <ThemeProvider defaultTheme="system">
            <TooltipProvider>
                <RouterProvider router={router} />
            </TooltipProvider>
        </ThemeProvider>
    );
}

export default App;
