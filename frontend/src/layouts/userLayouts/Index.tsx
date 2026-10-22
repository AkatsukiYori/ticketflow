import Header from "./Header";
import { Outlet } from "react-router-dom";
import Styles from "../../css/layouts/user/layouts.module.css";
import Footer from "./Footer";

export default function UserLayout() {
    return (
        <div className={Styles.main}>
            <Header />
            <Outlet />
            <Footer />
        </div>
    );
}