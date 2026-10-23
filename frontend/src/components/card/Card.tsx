import { useState } from "react";
import TicketDetailModal from "../modals/ticketDetail/TicketDetail";
import Styles from "./card.module.css";
import { X, MessageCircleMore, LockOpenIcon, LogsIcon, Star, Dot, ArrowRightCircle } from "lucide-react";

type Props = {
    data: any,
    onClickClosed: (ticketNo: string) => void;
    onClickResponse: (ticketNo: string) => void;
    onClickOpenTicket: (ticketNo: string) => void;
    onClickLogs: (ticketId: number) => void;
    onClickRating: (ticketNo: string) => void;
}

export default function Card({ data, onClickClosed, onClickResponse, onClickOpenTicket, onClickLogs, onClickRating }: Props) {
    const [open, setOpen] = useState(false);

    const tombol = {
        tutup: <button type="button" className={Styles['btn-closed']} onClick={() => onClickClosed(data.ticket_no)}><X size={18} /> Tutup Tiket</button>,
        respon: <button type="button" className={Styles['btn-respon']} onClick={() => onClickResponse(data.ticket_no)}><MessageCircleMore size={18} /> Respon</button>,
        buka: <button type="button" className={Styles['btn-open-ticket']} onClick={() => onClickOpenTicket(data.ticket_no)}><LockOpenIcon size={18} /> Buka Ticket</button>,
        rating: <button type="button" className={Styles['btn-rating']} onClick={() => onClickRating(data.ticket_no)}><Star size={18} /> Rating</button>,
        log: <button type="button" className={Styles['btn-logs']} onClick={() => onClickLogs(data.id)}><LogsIcon size={18} /> Logs</button>
    };

    const latestLogs = data?.log?.[0];
    const isFeedback = latestLogs?.status === "feedback" && !latestLogs?.auto_closed && latestLogs?.user_id !== null;
    const isExpired = data?.expired_at !== null;
    const isClosed = latestLogs?.status === "closed";
    const hasRating = !!data?.rating;

    return (
        <>
            <div className={Styles['card']} style={{ width: "100%" }}>
                <div className={Styles['card-content']}>
                    <div className={Styles['card-content-left']}>
                        <div className={Styles['card-header']}>
                            <p style={{ fontSize: 14, margin: 0 }}>#{data.ticket_no} <span style={{ display: "inline-flex", alignItems: "center" }}><Dot size={10}/></span> {new Date(data.report_date).toLocaleString("id-ID", {
                                day: "2-digit",
                                month: "long",
                                year: "numeric",
                                hour: "2-digit",
                                minute: "2-digit",
                                timeZone: "Asia/Jakarta"
                            }).replaceAll(/\./g, ":").replaceAll(" pukul", ",")} <span style={{ display: "inline-flex", alignItems: "center" }}><Dot size={10}/></span> {data.fk_member?.username}</p>
                        </div>
                        <div className={Styles['card-body']}>
                            <div className={Styles['card-body-top']}>
                                <div>
                                    <a
                                        onClick={() => setOpen(true)}
                                        style={{
                                            marginBottom: 0,
                                            marginTop: 0,
                                            fontWeight: "bold",
                                            fontSize: "18px",
                                            cursor: "pointer"
                                        }}>{data.ticket_title} </a>
                                    {data.status === "completed" && data.closed_at ?
                                            <span style={{ backgroundColor: "#dfdfdf", padding: "4px 16px", borderRadius: "16px", fontSize: 12 }}>Closed</span>
                                        : data.status === "pending" ? 
                                            <span style={{ backgroundColor: "#FEF08A", padding: "4px 16px", borderRadius: "16px", fontSize: 12 }}>Pending</span>
                                        : data.status === "on_progress" ?
                                            <span style={{ backgroundColor: "#FFD6A5", padding: "4px 16px", borderRadius: "16px", fontSize: 12 }}>On Progress</span>
                                        : data.status === "completed" ?
                                            <span style={{ backgroundColor: "#BBF7D0", padding: "4px 16px", borderRadius: "16px", fontSize: 12 }}>Feedback</span>
                                        : data.status === "reject" ?
                                            <span style={{ backgroundColor: "#FECACA", padding: "4px 16px", borderRadius: "16px", fontSize: 12 }}>Reject</span>
                                        : <></>
                                    }
                                </div>
                                {data.priority && (
                                    <>
                                        <div className="circle" style={{ width: "10px", height: "10px", borderRadius: "50%", backgroundColor: data.priority === "low" ? "limegreen" : data.priority === "mid" ? "orange" : "red" }}></div><span style={{ marginLeft: "-8px", fontSize: "16px" }}>{data.priority.charAt(0).toUpperCase() + data?.priority.slice(1)}</span>
                                    </>
                                )}
                            </div>
                            <p style={{ margin: 0 }}>{data.problem}</p>
                        </div>
                        <div className={Styles['card-footer']}>
                            {isFeedback && (
                                <>
                                    {tombol.tutup}
                                    {tombol.respon}
                                </>
                            )}

                            {!isClosed && hasRating && !isExpired && (
                                <>
                                    {tombol.buka}
                                </>
                            )}

                            {isClosed && !hasRating && !isExpired && (
                                <>
                                    {tombol.buka}
                                    {tombol.rating}
                                </>
                            )}

                            {!isClosed && !hasRating && isExpired && (
                                <>
                                    {tombol.rating}
                                </>
                            )}

                            {tombol.log}
                        </div>
                    </div>
                    <div className={Styles['card-content-right']}>
                        <button type="button"><ArrowRightCircle size={30} onClick={() => setOpen(true)} /></button>
                    </div>
                </div>
            </div>

            <TicketDetailModal open={open} data={data} onClose={() => setOpen(false)} />
        </>
    );
}