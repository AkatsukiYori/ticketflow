import { createColumnHelper } from "@tanstack/react-table";

type detailTicketUser = {
    fk_ticket_id: {
        ticket_no: string;
        ticket_title: string;
        report_date: Date;
        closed_at: Date;
        priority: string;
        fk_category_id: {
            name: string;
        }
    }
}

const columnHelper = createColumnHelper<detailTicketUser>();

export const DetailTicketPerUserColumn = () => [
    columnHelper.accessor("fk_ticket_id.ticket_no", {
        header: "Ticket No",
        size: 15
    }),
    columnHelper.accessor("fk_ticket_id.ticket_title", {
        header: "Ticket Title",
        size: 20
    }),
    
    columnHelper.accessor("fk_ticket_id.fk_category_id.name", {
        header: "Category",
        size: 15
    }),
    columnHelper.accessor("fk_ticket_id.priority", {
        header: "Priority",
        size: 15,
        cell: ({ row }) => {
            const data = row.original;
            return (
                <>
                    {data.fk_ticket_id.priority.toUpperCase()}
                </>
            )
        }
    }),
    columnHelper.accessor(row => new Date(row.fk_ticket_id.report_date), {
        id: "fk_ticket_id.report_date",
        header: "Report Date",
        size: 15,
        sortingFn: "datetime",
        cell: ({ getValue }) => {
            return getValue<Date>().toLocaleString("en-US", {
                day: "2-digit",
                month: "long",
                year: "numeric",
                timeZone: "Asia/Jakarta"
            });
        }
    }),
    columnHelper.accessor(row => new Date(row.fk_ticket_id.closed_at), {
        id: "fk_ticket_id.closed_at",
        header: "Closed Date",
        size: 15,
        sortingFn: "datetime",
        cell: ({ getValue }) => {
            return getValue<Date>().toLocaleString("en-US", {
                day: "2-digit",
                month: "long",
                year: "numeric",
                timeZone: "Asia/Jakarta"
            });
        }
    })
];