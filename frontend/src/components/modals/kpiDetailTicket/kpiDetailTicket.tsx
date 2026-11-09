import { Users2 } from "lucide-react";
import { Buttons } from "../../buttons/Button";
import Styles from "./kpiDetailTicket.module.css";
import { useEffect, useMemo, useState } from "react";
import DataTables from "../../datatables/DataTable";
import { getCoreRowModel, getFilteredRowModel, getPaginationRowModel, getSortedRowModel, useReactTable } from "@tanstack/react-table";
import { DetailTicketPerUserColumn } from "./column";
import ChangeKpiModal from "../../changeKPI/changeKpiModal";

type DataChangePayload = {
    kpi_id: number;
    tickets: number[];
    userId: number;
}

type Props = {
    open: boolean;
    data: any;
    dataKPI?: any;
    activeStatusId: number | null;
    onClose: () => void;

    ticketTitleSearch: (title: string) => void;
    ticketNoSearch: (no_ticket: string) => void;

    getChangeTicketInfo: (data: DataChangePayload) => void;
}

export default function KpiDetailTicket({
    open,
    onClose,
    data,
    activeStatusId,
    ticketTitleSearch,
    ticketNoSearch,
    dataKPI,
    getChangeTicketInfo,
} : Props) {
    const [changeOpen, setChangeOpen] = useState(false);
    const [pendingChange, setPendingChange] = useState<Omit<DataChangePayload, "kpi_id"> | null>(null);

    const [activeUserId, setActiveUserId] = useState<number | null>(null);

    const filteredTickets = useMemo(() => {
        if(!activeUserId || !data?.length) return [];

        const activeUser = data.find(
            (item: any) => item.id === activeUserId
        );

        return activeUser?.kpi_detail ?? [];
    }, [data, activeUserId]);

    function handleChangeKPI(tickets: number[], userId: number) {
        setPendingChange({
            tickets,
            userId
        });

        setChangeOpen(true);
    }

    function handleSubmitChangeKPI(kpi_id: number) {
        if(!pendingChange) return;

        getChangeTicketInfo({
            kpi_id,
            tickets: pendingChange.tickets,
            userId: pendingChange.userId
        });

        setChangeOpen(false);
        setPendingChange(null);
    }

    const getColumns = useMemo(() => DetailTicketPerUserColumn(handleChangeKPI), [handleChangeKPI]);
        
    const table = useReactTable({
        data: filteredTickets,
        columns: getColumns,
        getCoreRowModel: getCoreRowModel(),
        getFilteredRowModel: getFilteredRowModel(),
        getSortedRowModel: getSortedRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
        initialState: {
            pagination: {
                pageSize: 10
            }
        }
    });

    useEffect(() => {
        if (open) {
            setActiveUserId(activeStatusId);
        }
    }, [open, activeStatusId]);

    if(!open) return null;

    return (
        <>
            <section className={`${Styles['modal-overlay']} ${open ? Styles['modal-overlay-show'] : "hide"}`}>
                <section className={`${Styles['modal-popup']} ${open ? Styles['modal-popup-show'] : "hide"}`}>
                    <div className={Styles['modal-header']}>
                        <h2>List Ticket per Users</h2>
                        <Buttons label="X" func="header-close" btnTitle="Close" onClick={onClose} />
                    </div>
                    <div className={Styles['modal-body']}>
                        <div className={Styles['user-lists']}>
                            <div>
                                <Users2 size={26} />
                                <p>Choose Admin</p>
                            </div>
                            <div>
                                {data.map((item: any) => (
                                    <div
                                        key={item.id}
                                        className={`${Styles['user-detail']} ${item.id === activeUserId ? Styles['active'] : ""}`}
                                        onClick={() => setActiveUserId(item.id)}
                                    >
                                        <div>
                                            <h4>{item.username}</h4>
                                            <p>{item.location}</p>
                                        </div>
                                        <div>
                                            {item.kpi_detail?.length} Tickets
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div className={Styles['middle-line']}></div>
                        <div className={Styles['user-tables']}>
                            <div className={Styles['ticket-filter']}>
                                <input
                                    type="text"
                                    placeholder="Search ticket no..."
                                    autoComplete="off"
                                    onChange={(e) => ticketNoSearch(e.target.value)}
                                />
                                <input
                                    type="text"
                                    placeholder="Search ticket title..."
                                    autoComplete="off"
                                    onChange={(e) => ticketTitleSearch(e.target.value)}
                                />
                            </div>
                            <div>
                                <DataTables
                                    table={table}
                                />
                            </div>
                        </div>
                    </div>
                    <div className={Styles['modal-footer']}>
                        <Buttons label="Cancel" btnTitle="Cancel" func="cancel" onClick={onClose} />
                    </div>
                </section>
            </section>

            <ChangeKpiModal
                open={changeOpen}
                onClose={() => setChangeOpen(false)}
                onClick={handleSubmitChangeKPI}
                dataKPI={dataKPI}
            />
        </>
    );
}