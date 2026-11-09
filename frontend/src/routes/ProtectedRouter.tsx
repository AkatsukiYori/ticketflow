import { useEffect, type ReactNode } from "react";
import { Navigate, useNavigate } from "react-router-dom";

type Props = {
    children: ReactNode,
    isAuthPage?: Boolean
};


const clearSession = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("username");
    localStorage.removeItem("location");
    localStorage.removeItem("role");
    localStorage.removeItem("expire");
};

export default function ProtectedRouter({ children, isAuthPage = false }: Props) {
    const navigate = useNavigate();

    const token = localStorage.getItem("token");
    const expire = Number(localStorage.getItem("expire"));

    const isExpire = !expire || Date.now() >= expire;

    useEffect(() => {
        if (!token || isExpire) return;

        const checkSession = () => {
            if (Date.now() >= expire) {
                clearSession();
                navigate("/admin-login", { replace: true });
            }
        };

        const remainingTime = expire - Date.now();

        const timeout = setTimeout(checkSession, remainingTime);

        const handleVisibility = () => {
            if (document.visibilityState === "visible") {
                checkSession();
            }
        };

        window.addEventListener("focus", checkSession);
        document.addEventListener("visibilitychange", handleVisibility);

        return () => {
            clearTimeout(timeout);
            window.removeEventListener("focus", checkSession);
            document.removeEventListener("visibilitychange", handleVisibility);
        };
    }, [token, expire, isExpire, navigate]);

    if(token && isExpire) {
        clearSession();
        return <Navigate to="/admin-login" replace />
    }

    if(!isAuthPage && !token) {
        return <Navigate to="/admin-login" replace />
    }

    if(isAuthPage && token && !isExpire) {
        return <Navigate to="/admin/dashboard" replace />
    }

    return <>{children}</>
}