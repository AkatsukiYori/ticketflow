import Card from "../../components/card/Card";
import { Notifications } from "../../components/notifications/notification";
import { useEffect, useMemo, useState } from "react";
import { InputText, SelectOptions } from "../../components/inputs/Input";
import Styles from "../../css/layouts/user/home.module.css";
import { useApi } from "../../hooks/useApi";

import ResponseModal from "../../components/modals/response/ResponseModal";
import ConfirmModal from "../../components/modals/confirmModal/ConfirmModal";
import ReopenModal from "../../components/modals/reopen/ReopenModal";
import LogsModal from "../../components/modals/log/ViewLogs";
import RatingModal from "../../components/modals/rating/RatingModal";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export default function CheckTicketStatus() {
    const { callApi } = useApi();
    const queryClient = useQueryClient();

    const date = new Date();
    const getToday = () => {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const day = String(date.getDate()).padStart(2, "0");
        return `${year}-${month}-${day}`;
    };

    const getFirstDayOfMonth = () => {
        return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-01`;
    }

    const [open, setOpen] = useState(false);
    const [confirmModal, setConfirmModal] = useState(false);
    const [openTicket, setOpenTicket] = useState(false);
    const [openLogs, setOpenLogs] = useState(false);
    const [openRating, setOpenRating] = useState(false);

    const [ticketNo, setTicketNo] = useState("");
    const [ticketSearch, setTicketSearch] = useState("");
    const [ticketTitleSearch, setTicketTitleSearch] = useState("");
    const [userSearch, setUserSearch] = useState("");
    const [ticketStatus, setTicketStatus] = useState("");
    const [startMonth, setStartMonth] = useState(getFirstDayOfMonth());
    const [endMonth, setEndMonth] = useState(getToday());
    const [ticketId, setTicketId] = useState(0);

    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);

    const fetchTicket = async () => {
        const isFiltering = 
            ticketSearch || 
            userSearch || 
            startMonth ||
            endMonth || 
            ticketTitleSearch || 
            ticketStatus;

        const url = isFiltering ?
            `tickets/filter-ticket?startMonth=${startMonth}&endMonth=${endMonth}&no=${ticketSearch}&user=${userSearch}&title=${ticketTitleSearch}&status=${ticketStatus}` :
            `tickets/get-all-ticket?status=${false}`;


        const res = await callApi("get", url);
        return Array.isArray(res) ? res : res?.data || [];
    };

    const { data = [] } = useQuery({
        queryKey: [
            'ticket',
            startMonth,
            endMonth,
            ticketSearch,
            userSearch,
            ticketTitleSearch,
            ticketStatus
        ],
        queryFn: fetchTicket,
        refetchOnWindowFocus: true,
        refetchOnMount: true,
        staleTime: 0
    });

    const handleModalResponse = (ticketNo: string) => {
        setTicketNo(ticketNo);
        setOpen(true);
    }

    const handleModalClosed = (ticketNo: string) => {
        setConfirmModal(true);
        setTicketNo(ticketNo);
    }

    const handleModalOpenTicket = (ticketNo: string) => {
        setOpenTicket(true);
        setTicketNo(ticketNo);
    }

    const handleModalLogs = (ticketId: number) => {
        setOpenLogs(true);
        setTicketId(ticketId);
    }

    const handleModalRating = (ticketNo: string) => {
        setOpenRating(true);
        setTicketNo(ticketNo);
    }

    const handleOpenTicketMutation = useMutation({
        mutationFn: async () => {
            return await callApi("put", `/tickets/re-open/${ticketNo}`, {
                userId: null
            });
        },
        onSuccess: (res) => {
            Notifications({ message: res.message, variantType: "success", persist: false });
            setOpenTicket(false);

            queryClient.invalidateQueries({
                queryKey: ['ticket']
            });
        },
        onError: (_error: any) => {
            Notifications({ message: "Terjadi kesalahan.", variantType: "error", persist: false });
        }
    })

    function handleOpenTicket() {
        handleOpenTicketMutation.mutate();
    }

    const handleCloseTicketMutation = useMutation({
        mutationFn: async () => {
            return await callApi("put", `/tickets/close-ticket/${ticketNo}`);
        },
        onSuccess: (res) => {
            Notifications({ message: res.message, variantType: "success", persist: false });
            setConfirmModal(false);

            queryClient.invalidateQueries({
                queryKey: ['ticket']
            });
        },
        onError: (_error: any) => {
            Notifications({ message: "Terjadi Kesalahan", variantType: "error", persist: false })
        }
    })

    function handleCloseTicket() {
        handleCloseTicketMutation.mutate();
    }

    const handleResponseTicketMutation = useMutation({
        mutationFn: async (payload: any) => {
            return await callApi("put", `/tickets/feedback/${ticketNo}`, payload);
        },
        onSuccess: () => {
            Notifications({ message: "Respon berhasil dikirimkan.", variantType: "success", persist: false });
            setOpen(false);

            queryClient.invalidateQueries({
                queryKey: ['ticket']
            });
        },
        onError: () => {
            Notifications({ message: "Terjadi Kesalahan", variantType: "error", persist: false });
        }
    })

    function handleResponTicket(responValue: string) {
        const payload = {
            isAdmin: false,
            reason: responValue,
            role: "user",
            user_id: null
        }

        handleResponseTicketMutation.mutate(payload);
    }

    const handleSubmitRatingMutation = useMutation({
        mutationFn: async ({ticketNo, payload}: { ticketNo: string, payload: any }) => {
            return await callApi("post", `/tickets/rating/${ticketNo}`, payload);
        },
        onSuccess: (res) => {
            Notifications({ message: res.message, variantType: "success", persist: false });
            setOpenRating(false);

            queryClient.invalidateQueries({
                queryKey: ['ticket']
            });
        },
        onError: (_error: any) => {
            Notifications({ message: "Terjadi   kesalahan.", variantType: "error", persist: false })
        }
    })

    function handleSubmitRating(_ticketNo: string, pesan: string, rating: number) {
        const payload = {
            score: rating,
            note: pesan,
        }

        handleSubmitRatingMutation.mutate({ticketNo, payload});
    }

    const selectedTicket = data?.find((t: any) => t.ticket_no === ticketNo);

    const totalPage = Math.max(1, Math.ceil(data.length / pageSize));
    const paginationData = useMemo(() => {
        const start = (page - 1) * pageSize;
        const end = start + pageSize;

        return data.slice(start, end);
    }, [data, page, pageSize]);

    useEffect(() => {
        setPage(1);
    }, [ticketSearch, ticketTitleSearch, userSearch, ticketStatus, startMonth, endMonth]);

    return (
        <main className={Styles['main-content-status']}>
            <section className={Styles['content-header']}>
                <h2 style={{ marginBottom: 0 }}>Cek Status Tiket</h2>
                <p style={{ marginTop: 0 }}>Cek tiket anda untuk melihat status dan perkembangan penanganan tiket.</p>

                <div className={Styles['filter']}>
                    <InputText type="text" placeholder="Cari nomor tiket..." value={ticketSearch} onChangeInput={(e) => setTicketSearch(e.target.value)} />
                    <InputText type="text" placeholder="Cari tiket" value={ticketTitleSearch} onChangeInput={(e) => setTicketTitleSearch(e.target.value)} />
                    <InputText type="text" placeholder="Cari nama pengguna..." value={userSearch} onChangeInput={(e) => setUserSearch(e.target.value)} />
                    <SelectOptions
                        name="filterStatus"
                        id="filterStatus"
                        placeholder="Filter Status"
                        searchAble={false}
                        value={ticketStatus}
                        options={[
                            { label: "Semua Status", value: "" },
                            { label: "Pending", value: "pending" },
                            { label: "On Progress", value: "on_progress" },
                            { label: "Feedback", value: "completed" },
                            { label: "Closed", value: "closed" },
                            { label: "Reject", value: "reject" }
                        ]}
                        onChangeSelect={(e) => setTicketStatus(e ? e.value : "")}
                    />
                    <InputText type="date" value={startMonth} onChangeInput={(e) => setStartMonth(e.target.value)} />
                    <InputText type="date" value={endMonth} onChangeInput={(e) => setEndMonth(e.target.value)} />
                </div>
            </section>
            <section className={Styles['content-body']}>
                {data.length > 0 ? (
                    <>
                        {paginationData.map((ticket: any, _index: number) => (
                            <Card
                                key={ticket.id}
                                data={ticket}
                                onClickClosed={handleModalClosed}
                                onClickResponse={handleModalResponse}
                                onClickOpenTicket={handleModalOpenTicket}
                                onClickLogs={handleModalLogs}
                                onClickRating={handleModalRating}
                            />
                        ))}
                    </>
                ) : (
                    <>
                        <p style={{ textAlign: "center" }}>Belum ada ticket.</p>
                    </>
                )}
            </section>
            <section className={Styles.pagination}>
                <section>
                    Showing {paginationData.length} of {data.length} entries 
                </section>

                <section className={Styles.paginationControls}>
                    <button
                        className={page <= 1 ? `${Styles['button-disabled']}` : Styles['button-enabled']}
                        disabled={page <= 1}
                        onClick={() => setPage(1)}
                    >
                        {"<<"}
                    </button>

                    <button
                        className={page <= 1 ? `${Styles['button-disabled']}` : Styles['button-enabled']}
                        disabled={page <= 1}
                        onClick={() => setPage(page - 1)}
                    >
                        {"<"}
                    </button>

                    <span>
                        Page {page} of {totalPage}
                    </span>

                    <button
                        className={page >= totalPage ? `${Styles['button-disabled']}` : Styles['button-enabled']}
                        disabled={page >= totalPage}
                        onClick={() => setPage(prev => Math.min(prev + 1, totalPage))}
                    >
                        {">"}
                    </button>

                    <button
                        className={page >= totalPage ? `${Styles['button-disabled']}` : Styles['button-enabled']}
                        disabled={page >= totalPage}
                        onClick={() => setPage(totalPage)}
                    >
                        {">>"}
                    </button>
                </section>
                <section className={Styles['total-pages']}>
                    <span>Showing </span>
                    <select
                        value={pageSize}
                        onChange={(e) => {
                            setPageSize(Number(e.target.value));
                            setPage(1);
                        }}
                    >
                        <option value={10}>10</option>
                        <option value={25}>25</option>
                        <option value={50}>50</option>
                        <option value={100}>100</option>
                    </select>
                </section>
            </section>

            <ResponseModal open={open} onClose={() => setOpen(false)} onClick={handleResponTicket} />
            <ConfirmModal open={confirmModal} onClose={() => setConfirmModal(false)} isTicket={false} message={`Apakah anda yakin ingin menutup tiket #${ticketNo}? Pastikan kendala anda sudah teratasi sebelum menutup tiket. Dengan menutup tiket, ini menandai laporan anda sudah terselesaikan sepenuhnya.`} label="Konfirmasi Tutup Tiket" btnCancel="Batal" btnYes="Tutup Tiket" onConfirm={handleCloseTicket} />
            <ReopenModal open={openTicket} onClose={() => setOpenTicket(false)} data={selectedTicket} onClick={handleOpenTicket} role="" />
            <LogsModal open={openLogs} onClose={() => setOpenLogs(false)} ticketId={ticketId} />
            <RatingModal open={openRating} onClose={() => setOpenRating(false)} ticketNo={ticketNo} onClick={handleSubmitRating} />
        </main>
    );
}
