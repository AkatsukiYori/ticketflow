import Styles from "./reopenModal.module.css";
import { Buttons } from "../../buttons/Button";
import { TriangleAlertIcon } from "lucide-react";

type Props = {
    open: boolean;
    onClick: () => void;
    onClose: () => void;
    data: any;
    role?: string;
}

export default function ReopenModal({ open, onClick, onClose, data, role } : Props) {
    const isDisabled = data?.kpi_detail != null ? false : true;
    const isRoleAdmin = role === "admin";

    const message = isDisabled && !isRoleAdmin ?
        `Pemberitahuan: Tiket ini telah dimasukan ke dalam poin KPI.
        Silahkan hubungi admin untuk keluarkan dari daftar tersebut sebelum melanjutkan proses pembukaan tiket.`
        : "Notice: This ticket has been included in the KPI Points. Please unregister it before processing the open ticket.";

    return (
        <section className={`${Styles['modal-overlay']} ${open ? Styles['modal-overlay-show'] : "hide"}`}>
            <section className={`${Styles['modal-popup']} ${open ? Styles['modal-popup-show'] : "hide"}`}>
                <div className={Styles['modal-body']} style={{ display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center" }}>
                    <h3 style={{ margin: 0, display: "flex", alignItems: "center", gap: "8px" }}><TriangleAlertIcon />Are you sure ?</h3>
                    <p style={{ marginTop: "10px", marginBottom: 0, textAlign: "center" }}>Are you sure want to re-open ticket #{data?.ticket_no}</p>
                </div>
                <div style={{ display: "flex", gap: "10px", marginTop: "16px" }}>
                    <Buttons label="Open" func="submit" btnTitle={message} onClick={onClick} isDisabled={isDisabled} />
                    <Buttons label="Cancel" func="cancel" btnTitle="Cancel" onClick={onClose} />
                </div>
                {isDisabled && (
                    <span style={{ color: "red", fontSize: "12px", marginTop: "8px" }}>{message}</span>
                )}

            </section>
        </section>
    );
}