import { Navigate, useRoutes } from "react-router-dom";
import Dashboard from "../pages/admin/dashboard";
import Ticket from "../pages/admin/ticket";
import Category from "../pages/admin/category";
import Documentation from "../pages/admin/documentation";
import Logs from "../pages/admin/log";
import Report from "../pages/admin/reports";
import AdminLayout from "../layouts/adminLayouts/Index";
import ProtectedRouter from "./ProtectedRouter";
import Members from "../pages/admin/members/index";
import TicketIKB from "../pages/admin/ticket_ikb/index";
import KPI from "../pages/admin/kpi";
import NotFound from "../pages/notFound";

export default function AdminRouter() {
    const routes = useRoutes([
        {
            path: "/",
            element: (
                <ProtectedRouter>
                    <AdminLayout></AdminLayout>
                </ProtectedRouter>
            ),
            children: [
                { index: true, element: <Navigate to="/dashboard" replace /> },
                { path: "dashboard", element: <Dashboard /> },
                { path: "ticket", element: <Ticket /> },
                { path: "ticket-ikb", element: <TicketIKB /> },
                { path: "category", element: <Category /> },
                { path: "users", element: <Members /> },
                { path: "documentation", element: <Documentation /> },
                { path: "report", element: <Report /> },
                { path: "logs", element: <Logs /> },
                { path: "kpi", element: <KPI /> },

                // IF ROUTE NOT FOUND
                { path: "*", element: <NotFound /> },
            ],
        },
    ]);
    return routes;
}