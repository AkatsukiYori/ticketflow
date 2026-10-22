import { ArrowLeft } from "lucide-react";
import Styles from "../css/layouts/notFound.module.css";
import { useNavigate } from "react-router-dom";

export default function NotFound() {
    const navigate = useNavigate();

    return (
        <section className={Styles['wrapper']}>
            <div>
                <div className={Styles['header']}>
                    <p>
                        404
                    </p>
                    <h1>
                        Halaman Tidak Ditemukan
                    </h1>
                </div>
                <div className={Styles['body']}>
                    <p>
                        Maaf, halaman yang kamu cari tidak tersedia atau alamat URL yang dimasukan tidak valid.
                    </p>
                    <button
                        type="button"
                        title="Kembali"
                        onClick={() => navigate("/")}
                    >
                        <ArrowLeft size={20} />
                        Kembali
                    </button>
                </div>
            </div>
            <div className={Styles['footer']}>
                <p>
                    Ticketflow - Sistem HelpDesk Internal
                </p>
            </div>
        </section>
    );
}