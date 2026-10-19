import { Buttons } from "../../buttons/Button";
import Styles from "./ticketDetail.module.css";

import Zoom from "react-medium-image-zoom";
import "react-medium-image-zoom/dist/styles.css";
import { Star } from "lucide-react";
import { useCallback } from "react";
import { Notifications } from "../../notifications/notification";
import { useApi } from "../../../hooks/useApi";
import { useQuery } from "@tanstack/react-query";

type Props = {
    open: boolean;
    data: any;
    onClose: () => void;
}

export default function TicketDetailModal({ open, data, onClose }: Props) {
    if(!open) return null;

    const { callApi } = useApi();
    const fetchFeedback = useCallback(async () => {
        try {
            return await callApi("get", `/tickets/get-feedback-tickets/${data?.ticket_no}`);
        } catch (error: any) {
            Notifications({ message: "Failed to fetch data.", variantType: 'error', persist: false });
        }
    }, [callApi, data?.ticket_no]);

    const { data: feedbackData } = useQuery({
        queryKey: ['feedback', data?.ticket_no],
        queryFn: fetchFeedback,
        refetchOnWindowFocus: true,
        refetchOnMount: true,
        staleTime: 0,
        enabled: !!data?.ticket_no
    });

    return (
        <div className={`${Styles['modal-overlay']} ${open ? Styles['modal-overlay-show'] : "hide"}`}>
            <div className={`${Styles['modal-popup']} ${open ? Styles['modal-popup-show'] : "hide"}`}>
                <div className={Styles['modal-header']}>
                    <div>
                        <h2 style={{ margin: 0 }}>Ticket Detail</h2>
                        <p style={{ margin: 0 }}>#{data?.ticket_no}</p>
                    </div>
                    <Buttons label="X" func="header-close" btnTitle="Close" onClick={onClose} />
                </div>
                <div className={Styles['modal-body']} style={{ display: "flex", flexDirection: "row" }}>
                    <div style={{ flex: 2 }}>
                        <div className={Styles['modal-body-content']}>
                            <h4>Information</h4>
                            <table>
                                <tbody>
                                    <tr>
                                        <td>Ticket No</td>
                                        <td>{data?.ticket_no}</td>
                                    </tr>
                                    <tr>
                                        <td>Date</td>
                                        <td>{new Date(data?.report_date).toLocaleDateString("en-US", {
                                            day: "2-digit",
                                            month: "long",
                                            year: "numeric",
                                            hour: "2-digit",
                                            minute: "2-digit",
                                            timeZone: "Asia/Jakarta"
                                        }).replaceAll(/\./g, ":")}</td>
                                    </tr>
                                    <tr>
                                        <td>Status</td>
                                        <td>{data?.status?.split("_").map((word: String) => word.charAt(0).toUpperCase() + word.slice(1)).join(" ")}</td>
                                    </tr>
                                    <tr>
                                        <td>Priority</td>
                                        <td>{data?.priority?.toUpperCase() || "-"}</td>
                                    </tr>
                                    <tr>
                                        <td>Estimate</td>
                                        <td>{data?.estimate ? new Date(data?.estimate).toLocaleDateString("en-US", {
                                            day: "2-digit",
                                            month: "long",
                                            year: "numeric",
                                            hour: "2-digit",
                                            minute: "2-digit",
                                            timeZone: "Asia/Jakarta"
                                        }).replaceAll(/\./g, ":") : "-"}</td>
                                    </tr>
                                    {data?.closed_at && (
                                        <tr>
                                            <td>Closed At</td>
                                            <td>{new Date(data?.closed_at).toLocaleDateString("en-US", {
                                                day: "2-digit",
                                                month: "long",
                                                year: "numeric",
                                                hour: "2-digit",
                                                minute: "2-digit",
                                                timeZone: "Asia/Jakarta"
                                            }).replaceAll(/\./g, ":")}</td>
                                        </tr>
                                    )}
                                    {data?.status === "reject" && (
                                        <tr>
                                            <td>Reject Reason</td>
                                            <td>{data?.status_reason}</td>
                                        </tr>
                                    )}
                                    {data?.repoened_at && (
                                        <tr>
                                            <td>Reopened At</td>
                                            <td>{new Date(data?.reopened_at).toLocaleDateString("en-US", {
                                                day: "2-digit",
                                                month: "long",
                                                year: "numeric",
                                                hour: "2-digit",
                                                minute: "2-digit",
                                                timeZone: "Asia/Jakarta"
                                            }).replaceAll(/\./g, ":")}</td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>

                        <div className={Styles['modal-body-content']}>
                            <h4>Reported By</h4>
                            <table>
                                <tbody>
                                    <tr>
                                        <td>User</td>
                                        <td>{data?.fk_member?.username}</td>
                                    </tr>
                                    <tr>
                                        <td>Whatsapp No</td>
                                        <td>{data?.no_wa}</td>
                                    </tr>
                                    <tr>
                                        <td>Department</td>
                                        <td>{data?.fk_department?.name}</td>
                                    </tr>
                                    <tr>
                                        <td>Location</td>
                                        <td>{data?.location}</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>

                        <div className={Styles['modal-body-content']}>
                            <h4>Additional</h4>
                            <table>
                                <tbody>
                                    <tr>
                                        <td>Ticket Title</td>
                                        <td>{data?.ticket_title}</td>
                                    </tr>
                                    <tr>
                                        <td>Category</td>
                                        <td>{data?.fk_category_id?.name}</td>
                                    </tr>
                                    <tr>
                                        <td>PIC</td>
                                        <td>{data?.fk_users_id?.username || "-"}</td>
                                    </tr>
                                    {(data?.fk_category_id?.name == "IKB" || data?.fk_category_id?.name == "ikb")  && (
                                        <>
                                            <tr>
                                                <td>Modul</td>
                                                <td>{data?.modul}</td>
                                            </tr>
                                            <tr>
                                                <td>Sub Modul</td>
                                                <td>{data?.sub_modul}</td>
                                            </tr>
                                        </>
                                    )}
                                    <tr>
                                        <td>Problem</td>
                                        <td>{data?.problem}</td>
                                    </tr>
                                    <tr>
                                        <td>Note</td>
                                        <td>{data?.note || "-"}</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>

                        <div className={Styles['modal-body-content']}>
                            <h4>Attachment</h4>
                            {data?.images?.filename ?
                                <>
                                    <Zoom>
                                        <img
                                            src={`${import.meta.env.VITE_API_URL}/uploads/tickets/${data?.images?.filename}`}
                                            alt="Attachment"
                                            width="100%"
                                            height={400}
                                            style={{ objectFit: "contain" }}
                                        />
                                    </Zoom>
                                </>
                            : "No Attachment"}
                        </div>

                        <div className={Styles['modal-body-content']}>
                            <h4>Rating</h4>
                            {data?.rating?.score ? (
                                <>
                                    {[1,2,3,4,5].map((star) => (
                                        <span key={star}>
                                            {star <= data?.rating?.score ? <Star color="#FFD166" fill="#FFD166" /> : <Star color="#FFD166" />}
                                        </span>
                                    ))}
                                </>
                            ) : "No Rating"}
                        </div>
                    </div>
                    <div style={{ flex: 1 }}>
                        <h4 style={{ margin: 0 }}>Feedback</h4>
                        <div>
                            {feedbackData?.length > 0 ? (
                                <>
                                    {feedbackData.map((item: any) => (
                                        <>
                                            <div>
                                                {item.user_id ? (
                                                    <p style={{margin: 0 }}>
                                                        <span style={{ fontWeight: "bold" }}>{item.fk_admin_id?.username.toUpperCase()}</span> <span>{new Date(item.created_at).toLocaleString("id-ID", {
                                                            day: "2-digit",
                                                            month: "long",
                                                            year: "numeric",
                                                            hour: "2-digit",
                                                            minute: "2-digit",
                                                            timeZone: "Asia/Jakarta"
                                                        }).replaceAll(" pukul", ",").replaceAll(".", ":")}</span>
                                                    </p>
                                                ) : (
                                                    <p style={{margin: 0 }}>
                                                        <span style={{ fontWeight: "bold" }}>{data?.fk_member?.username.toUpperCase()}</span> <span>{new Date(item.created_at).toLocaleString("id-ID", {
                                                            day: "2-digit",
                                                            month: "long",
                                                            year: "numeric",
                                                            hour: "2-digit",
                                                            minute: "2-digit",
                                                            timeZone: "Asia/Jakarta"
                                                        }).replaceAll(" pukul", ",").replaceAll(".", ":")}</span>
                                                    </p>
                                                )}
                                                <p style={{ margin: 0 }}>
                                                    {item.message}
                                                </p>
                                            </div>
                                            <hr style={{ borderColor: "#f7f7f7" }} />
                                        </>
                                    ))}
                                </>
                            ) : (
                                <span>No feedback</span>
                            )}
                        </div>
                    </div>
                </div>
                <div className={Styles['modal-footer']}>
                    <Buttons label="Cancel" btnTitle="Cancel" func="cancel" onClick={onClose} />
                </div>
            </div>
        </div>
    );
}
