import { Home, LogIn } from "lucide-react";
import logo from "../../assets/logo.webp";
import Styles from "../../css/layouts/user/layouts.module.css";
import { useNavigate } from "react-router-dom";

export default function Header() {
    const navigate = useNavigate();

    return (
        <header className={Styles['navHeader']}>
            <section className={Styles['section-left']}>
                <div className={Styles['logo']}>
                    <img src={logo} alt="logo" loading="lazy" />
                </div>
                <div className={Styles['title']}>
                    <h2>TicketFlow</h2>
                    <p>Sistem HelpDesk Internal</p>
                </div>
            </section>
            <section className={Styles['section-right']}>
                <div className={Styles['section-desktop-button']}>
                    <button title="Beranda" onClick={() => navigate("/")}>Beranda</button>
                    <button title="Login" onClick={() => navigate("/admin-login")}>Login</button>
                </div>
                <div className={Styles['section-mobile-button']}>
                    <button title="Beranda" onClick={() => navigate("/")}><Home size={16} /></button>
                    <button title="Login" onClick={() => navigate("/admin-login")}><LogIn size={16} /></button>
                </div>
            </section>
        </header>
    );
}