import { getCoreRowModel, getFilteredRowModel, getPaginationRowModel, getSortedRowModel, useReactTable } from "@tanstack/react-table";
import Styles from "../../../css/layouts/admin/layouts.module.css";
import { useApi } from "../../../hooks/useApi";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Notifications } from "../../../components/notifications/notification";
import DataTables from "../../../components/datatables/DataTable";
import { kpiColumns } from "./columns";
import { InputText } from "../../../components/inputs/Input";
import { Buttons } from "../../../components/buttons/Button";
import KpiModal from "../../../components/modals/kpi/KpiModal";
import ConfirmModal from "../../../components/modals/confirmModal/ConfirmModal";
import KpiDetailModal from "../../../components/modals/kpiDetailModal/kpiDetailModal";

import ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import KpiDetailTicket from "../../../components/modals/kpiDetailTicket/kpiDetailTicket";

type RegisterPayload = {
    tickets: number[];
    kpiId: number;
    userId: number;
}

type UnregisterPayload = {
    tickets: number[];
    kpiId: number;
}

type Ticket = {
    ticket_title: string;
    closed_at: string | Date;
    report_date: string | Date;
    fk_category_id: {
        name: string
    };
}

type DataChangePayload = {
    kpi_id: number;
    tickets: number[];
    userId: number;
}

export default function KPI() {
    const { callApi } = useApi();
    const queryClient = useQueryClient();

    const [username, setUsername] = useState("");

    const [open, setOpen] = useState(false);
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [detailOpen, setDetailOpen] = useState(false);
    const [detailTicketOpen, setDetailTicketOpen] = useState(false);

    const [activeStatusId, setActiveStatusId] = useState<number | null>(null);

    const [mode, setMode] = useState<"create" | "edit">("create");
    const [selected, setSelected] = useState<any>(null);
    const [globalFilter, setGlobalFilter] = useState("");
    const [fieldError, setFieldError] = useState<{ [key: string]: string }>({});
    const [selectedID, setSelectedID] = useState<number>(0);
    const [ticketSearch, setTicketSearch] = useState("");
    const [deleteID, setDeletedID] = useState<number | null>(null);

    // Filter
    const [ticketNoSearch, setTicketNoSearch] = useState("");
    const [ticketTitleSearch, setTicketTitleSearch] = useState("");

    const [debouncedSearch, setDebouncedSearch] = useState("");
    const [debouncedTicketNoSearch, setDebouncedTicketNoSearch] = useState("");
    const [debouncedTicketTitleSearch, setDebouncedTicketTitleSearch] = useState("");

    const fetchKPI = useCallback(async () => {
        try {
            return await callApi("get", `/kpi/get-all-kpi`);
        } catch (error: any) {
            Notifications({ message: "Failed to fetch data.", variantType: 'error', persist: false });
        }
    }, [callApi]);

    const fetchCheckTicket = useCallback(async (userId: number, ticketTitle?: string) => {
        try {
            return await callApi("get", `/kpi/check-tickets/${userId}?ticketTitle=${encodeURIComponent(ticketTitle ?? "")}`);
        } catch (error: any) {
            Notifications({ message: "Failed to fetch data.", variantType: "error", persist: false });
        }
    }, [callApi]);

    const fetchTicketHasKpi = useCallback(async (kpiId: number, ticketTitle?: string) => {
        try {
            return await callApi("get", `/kpi/check-ticket-has-kpi/${kpiId}?ticketTitle=${encodeURIComponent(ticketTitle ?? "")}`)
        } catch (error: any) {
           Notifications({ message: "Failed to detch data.", variantType: "error", persist: false }); 
        }
    }, [callApi]);

    const fetchUser = useCallback(async () => {
        try {
            const username = localStorage.getItem("username");
            if(!username) return;

            return await callApi("get", `/users/get-user/${username}`);
        } catch (error: any) {
            Notifications({ message: "Failed to fetch data.", variantType: "error", persist: false });
        }
    }, [callApi]);
    
    const fetchUsers = useCallback(async () => {
        try {
            return await callApi("get", '/users/get-all-user');
        } catch (error: any) {
            Notifications({ message: "Failed to fetch data.", variantType: "error", persist: false });
        }
    }, [callApi]);

    const fetchUserTickets = useCallback(async(kpiId: number, ticketNo?: string, ticketTitle?: string) => {
        try {
            return await callApi("get", `/kpi/get-user-tickets/${kpiId}?ticketNo=${encodeURIComponent(ticketNo ?? "")}&ticketTitle=${encodeURIComponent(ticketTitle ?? "")}`);
        } catch (error: any) {
            Notifications({ message: "Failed to fetch data.", variantType: "error", persist: false });
        }
    }, [callApi]);

    const { data = [], isLoading, refetch, isFetching } = useQuery({
        queryKey: ["kpi"],
        queryFn: fetchKPI,
        refetchOnWindowFocus: true,
        refetchOnMount: true,
        staleTime: 0,
    });

    const { data: user } = useQuery({
        queryKey: ["user"],
        queryFn: fetchUser,
        refetchOnWindowFocus: true,
        refetchOnMount: true,
        staleTime: 0
    });

    const { data: unregisteredTickets = [] } = useQuery({
        queryKey: ["kpi", "unregistered-tickets", user?.id, debouncedSearch],
        queryFn: () => fetchCheckTicket(user.id, debouncedSearch),
        enabled: detailOpen && !!user?.id,
        refetchOnWindowFocus: true,
        refetchOnMount: true,
        staleTime: 0
    });

    const { data: registeredTickets = [] } = useQuery({
        queryKey: ["kpi", "registered-tickets", selectedID, debouncedSearch],
        queryFn: () => fetchTicketHasKpi(selectedID, debouncedSearch),
        enabled: !!selectedID,
        refetchOnWindowFocus: true,
        refetchOnMount: true,
        staleTime: 0
    });

    const { data: userTickets = [] } = useQuery({
        queryKey: [
            "kpi",
            "user-tickets",
            selectedID,
            debouncedTicketNoSearch,
            debouncedTicketTitleSearch
        ],
        queryFn: () =>
            fetchUserTickets(
                selectedID,
                debouncedTicketNoSearch,
                debouncedTicketTitleSearch
            ),
        enabled: detailTicketOpen === true && !!selectedID,
        refetchOnWindowFocus: true,
        refetchOnMount: true,
        staleTime: 0 
    });

    const handleRegisterMutation = useMutation({
        mutationFn: async ({ tickets, kpiId, userId }: RegisterPayload) => {
            return await callApi("post", `/kpi/register-ticket/${kpiId}`, {tickets, userId});
        },
        onSuccess: (res) => {
            Notifications({
                message: res.message,
                variantType: "success",
                persist: false
            });

            queryClient.invalidateQueries({
                queryKey: ["kpi"]
            });
        },
        onError: (_error: any) => {
            Notifications({ message: "Something went wrong.", variantType: "error", persist: false });
        }
    });

    const handleUnregisterMutation = useMutation({
        mutationFn: async ({ tickets, kpiId }: UnregisterPayload) => {
            return await callApi("put", `/kpi/unregister-ticket/${kpiId}`, {tickets});
        },
        onSuccess: (res) => {
            Notifications({
                message: res.message,
                variantType: "success",
                persist: false
            });

            queryClient.invalidateQueries({
                queryKey: ['kpi']
            });

            queryClient.invalidateQueries({
                queryKey: ["ticket"]
            });
        },
        onError: (_error: any) => {
            Notifications({ message: "Something went wrong.", variantType: "error", persist: false });
        }
    });

    const handleDataChangeKPI = useMutation({
        mutationFn: async ({
            kpi_id,
            tickets,
            userId
        }: DataChangePayload) => {
            const unregister = await callApi("put", `/kpi/unregister-ticket/${kpi_id}`, {tickets});
            const register = await callApi("post", `/kpi/register-ticket/${kpi_id}`, {tickets, userId});
            
            return {
                unregister,
                register
            };
        },
        onSuccess: (_res) => {
            Notifications({ message: "Ticket successful changed.", variantType: "success", persist: false });
            queryClient.invalidateQueries({
                queryKey: ['kpi']
            });

            queryClient.invalidateQueries({
                queryKey: ["ticket"]
            });
        },
        onError: (_error: any) => {
            Notifications({ message: "Something went wrong.", variantType: "error", persist: false });
        }
    });

    const { data: users } = useQuery({
        queryKey: ["users"],
        queryFn: fetchUsers,
        refetchOnWindowFocus: true,
        refetchOnMount: true,
        staleTime: 0
    });

    function handleModalCreate() {
        setOpen(true);
        setMode("create");
        setSelected(null);
    }

    function handleModalUpdate(data: any) {
        setOpen(true);
        setMode("edit");
        setSelected(data);
    }

    function handleModalDelete(id: number) {
        setConfirmOpen(true);
        setDeletedID(id)
    }

    function handleModalDetail(id: number) {
        setDetailOpen(true);
        setSelectedID(id);
    }

    function handleModalTicketDetail(id: number) {
        setDetailTicketOpen(true);
        setSelectedID(id);
    }

    function handleRegister(tickets: number[]) {
        if(!selectedID || !user?.id) return;

        handleRegisterMutation.mutate({
            tickets,
            kpiId: selectedID,
            userId: user.id
        });
    }

    function handleUnregister(tickets: number[]) {
        if(!selectedID) return;

        handleUnregisterMutation.mutate({
            tickets,
            kpiId: selectedID
        });
    }

    function handleTicketSearch(ticketTitle: string) {
        setTicketSearch(ticketTitle);
    }

    function handleChangeKPI(dataChange: DataChangePayload) {
        if(!dataChange) return;

        handleDataChangeKPI.mutate(dataChange);
    }

    const getColumns = useMemo(() => kpiColumns(handleModalUpdate, handleModalDelete, handleModalDetail, handleModalTicketDetail), [handleModalUpdate, handleModalDelete, handleModalDetail, handleModalTicketDetail]);
    
    const table = useReactTable({
        data: data ?? [],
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

    const handleCreateMutation = useMutation({
        mutationFn: async (data: any) => {
            return await callApi("post", `/kpi/create`, data);
        },
        onSuccess: (res) => {
            Notifications({
                message: res.message,
                variantType: "success",
                persist: false
            });

            queryClient.invalidateQueries({
                queryKey: ["kpi"]
            });

            setOpen(false);
            setFieldError({});
        },
        onError: (error: any) => {
            const errorArr = error.response?.data?.error;
            if(Array.isArray(errorArr)) {
                const formattedErrors: { [key: string]: string } = {};
                errorArr.forEach((err: any) => {
                    const fieldName = err.path[0];
                    formattedErrors[fieldName] = err.message;
                });

                setFieldError(formattedErrors);
                Notifications({ message: "Please fill in all reqiired fields.", variantType: "info", persist: false });
            } else {
                Notifications({ message: "Something went wrong.", variantType: "error", persist: false });
            }
        }
    });

    function handleCreate(data: any) {
        handleCreateMutation.mutate(data);
    }

    const handleUpdateMutation = useMutation({
        mutationFn: async (data: any) => {
            return await callApi("put", `/kpi/update/${data.id}`, data);
        },
        onSuccess: (res) => {
            Notifications({ message: res.message, variantType: "success", persist: false });

            queryClient.invalidateQueries({
                queryKey: ["kpi"]
            });

            setOpen(false);
            setFieldError({});
        },
        onError: (error: any) => {
            const errorArr = error.response?.data?.error;
            if(Array.isArray(errorArr)) {
                const formattedErrors: { [key: string]: string } = {};
                errorArr.forEach((err: any) => {
                    const fieldName = err.path[0];
                    formattedErrors[fieldName] = err.message;
                });

                setFieldError(formattedErrors);
                Notifications({ message: "Please fill in all required fields.", variantType: "info", persist: false });
            } else {
                Notifications({ message: "Something went wrong.", variantType: "error", persist: false });
            }
        }
    });

    function handleUpdate (data: any) {
        handleUpdateMutation.mutate(data);
    }

    const handleDeleteMutation = useMutation({
        mutationFn: async (id: number) => {
            return await callApi("put", `/kpi/delete/${id}`);
        },
        onSuccess: (res) => {
            Notifications({ message: res.message, variantType: "success", persist: false });

            queryClient.invalidateQueries({
                queryKey: ["kpi"]
            });

            setConfirmOpen(false);
        },
        onError: (_error: any) => {
            Notifications({ message: "Something went wrong.", variantType: "error", persist: false });
        }
    });

    function handleDelete (id: number)  {
        if(!id) return;
        handleDeleteMutation.mutate(id);
    }

    // EXPORT EXCEL
    const exportKPI = async () : Promise<void> => {
        const workbook = new ExcelJS.Workbook();
        const masterSheet = workbook.addWorksheet("KPI POINTS");

        masterSheet.columns = [
            { key: "no", width: 6 },
            { key: "key_performance_indicators", width: 50 },
            { key: "keterangan", width: 60 },
            { key: "bobot", width: 12 },
            { key: "target_per_tahun", width: 18 },
            { key: "formula", width: 25 },
            { key: "verificator", width: 25 }
        ];

        masterSheet.mergeCells("A1:G1");

        const columnWidths = [
            6,
            50,
            60,
            12,
            18,
            20,
            25
        ];

        columnWidths.forEach((width, index) => {
            masterSheet.getColumn(index + 1).width = width;
        });

        // START: KPI POINTS SHEET
        const ticketCell = masterSheet.getCell("A1");
        ticketCell.value = "KPI POINTS";
        ticketCell.font = {
            size: 16,
            bold: true,
            color: {
                argb: "FFFFFFFF"
            }
        };
        ticketCell.fill = {
            type: "pattern",
            pattern: "solid",
            fgColor: {
                argb: "FF1B499D"
            }
        };
        ticketCell.alignment = {
            vertical: "middle",
            horizontal: "center"
        };
        masterSheet.getRow(1).height = 30;

        const periodeRow = masterSheet.getRow(3);
        periodeRow.values = [`Periode ${new Date().getFullYear()}`];

        const printByRow = masterSheet.getRow(4);
        printByRow.values = [`Printed by : ${username.toUpperCase()}`];

        const headerRow = masterSheet.getRow(6);
        headerRow.values = [
            "No",
            "Key Performance Indicators",
            "Keterangan",
            "Bobot",
            "Target Per Tahun",
            "Formula",
            "Verificator"
        ];
        headerRow.height = 25;
        headerRow.eachCell((cell) => {
            cell.font = {
                bold: true
            },
            cell.border = {
                top: { style: "thin" },
                left: { style: "thin" },
                bottom: { style: "thin" },
                right: { style: "thin" },
            },
            cell.alignment = {
                vertical: "middle",
                horizontal: "center",
                wrapText: true
            }
        });

        (data ?? []).forEach((kpi: any, index: number) => {
            const isEmptyValue = kpi.value == null || kpi.value === "-";

            const row = masterSheet.addRow({
                no: index + 1,
                key_performance_indicators: kpi.name,
                keterangan: "-",
                bobot: kpi.weight + "%",
                target_per_tahun: (kpi.target_status === "qty" ? kpi.year_target : kpi.year_target + "%"),
                formula: kpi.formula,
                verificator: kpi.verificator || "-"
            });

            row.eachCell((cell, colNumber) => {
                cell.border = {
                    top: { style: 'thin' },
                    left: { style: 'thin' },
                    bottom: { style: 'thin' },
                    right: { style: 'thin' }
                },
                cell.alignment = {
                    vertical: "middle",
                    horizontal: [1, 4, 5, 6, 8].includes(colNumber) || isEmptyValue
                        ? "center"
                        : "left",
                    wrapText: true
                };
            });
        });
        // END: KPI POINTS SHEET

        // START: USER SHEET
        (users ?? []).forEach((user: any) => {
            const getUserName = user.username;
            const getUserRole = user.role;
            if(getUserRole.toLowerCase() === "admin") {
                const worksheet =  workbook.addWorksheet(getUserName.toUpperCase());
    
                worksheet.columns = [
                    { key: "no", width: 30 },
                    { key: "key_performance_indicators", width: 50 },
                    { key: "realisasi_per_tahun", width: 30 },

                    { key: "total_ticket_januari", width: 15 },
                    { key: "realisasi_januari", width: 15 },

                    { key: "total_ticket_februari", width: 15 },
                    { key: "realisasi_februari", width: 15 },

                    { key: "total_ticket_maret", width: 15 },
                    { key: "realisasi_maret", width: 15 },

                    { key: "total_ticket_april", width: 15 },
                    { key: "realisasi_april", width: 15 },

                    { key: "total_ticket_mei", width: 15 },
                    { key: "realisasi_mei", width: 15 },

                    { key: "total_ticket_juni", width: 15 },
                    { key: "realisasi_juni", width: 15 },

                    { key: "total_ticket_juli", width: 15 },
                    { key: "realisasi_juli", width: 15 },

                    { key: "total_ticket_agustus", width: 15 },
                    { key: "realisasi_agustus", width: 15 },

                    { key: "total_ticket_september", width: 15 },
                    { key: "realisasi_september", width: 15 },

                    { key: "total_ticket_oktober", width: 15 },
                    { key: "realisasi_oktober", width: 15 },

                    { key: "total_ticket_november", width: 15 },
                    { key: "realisasi_november", width: 15 },

                    { key: "total_ticket_desember", width: 15 },
                    { key: "realisasi_desember", width: 15 }
                ];
    
                // START: ROW REALIZATION
                worksheet.mergeCells("A1:AA1");

                worksheet.mergeCells("A3:A4");
                worksheet.mergeCells("B3:B4");
                worksheet.mergeCells("C3:C4");

                worksheet.getCell("A3").value = "No";
                worksheet.getCell("B3").value = "Key Performance Indicators";
                worksheet.getCell("C3").value = "Realisasi Per Tahun";

                // Column Januari
                worksheet.mergeCells("D3:E3");
                worksheet.getCell("D3").value  = "Januari";
                worksheet.getCell("D4").value  = "Total Ticket";
                worksheet.getCell("E4").value  = "Realisasi";

                // Column Februari
                worksheet.mergeCells("F3:G3");
                worksheet.getCell("F3").value  = "Februari";
                worksheet.getCell("F4").value  = "Total Ticket";
                worksheet.getCell("G4").value  = "Realisasi";

                // Column Maret
                worksheet.mergeCells("H3:I3");
                worksheet.getCell("H3").value  = "Maret";
                worksheet.getCell("H4").value  = "Total Ticket";
                worksheet.getCell("I4").value  = "Realisasi";

                // Column April
                worksheet.mergeCells("J3:K3");
                worksheet.getCell("J3").value  = "April";
                worksheet.getCell("J4").value  = "Total Ticket";
                worksheet.getCell("K4").value  = "Realisasi";

                // Column Mei
                worksheet.mergeCells("L3:M3");
                worksheet.getCell("L3").value  = "Mei";
                worksheet.getCell("L4").value  = "Total Ticket";
                worksheet.getCell("M4").value  = "Realisasi";

                // Column Juni
                worksheet.mergeCells("N3:O3");
                worksheet.getCell("N3").value  = "Juni";
                worksheet.getCell("N4").value  = "Total Ticket";
                worksheet.getCell("O4").value  = "Realisasi";

                // Column Juli
                worksheet.mergeCells("P3:Q3");
                worksheet.getCell("P3").value  = "Juli";
                worksheet.getCell("P4").value  = "Total Ticket";
                worksheet.getCell("Q4").value  = "Realisasi";

                // Column Agustus
                worksheet.mergeCells("R3:S3");
                worksheet.getCell("R3").value  = "Agustus";
                worksheet.getCell("R4").value  = "Total Ticket";
                worksheet.getCell("S4").value  = "Realisasi";

                // Column September
                worksheet.mergeCells("T3:U3");
                worksheet.getCell("T3").value  = "September";
                worksheet.getCell("T4").value  = "Total Ticket";
                worksheet.getCell("U4").value  = "Realisasi";

                // Column Oktober
                worksheet.mergeCells("V3:W3");
                worksheet.getCell("V3").value  = "Oktober";
                worksheet.getCell("V4").value  = "Total Ticket";
                worksheet.getCell("W4").value  = "Realisasi";

                // Column November
                worksheet.mergeCells("X3:Y3");
                worksheet.getCell("X3").value  = "November";
                worksheet.getCell("X4").value  = "Total Ticket";
                worksheet.getCell("Y4").value  = "Realisasi";

                // Column Desember
                worksheet.mergeCells("Z3:AA3");
                worksheet.getCell("Z3").value  = "Desember";
                worksheet.getCell("Z4").value  = "Total Ticket";
                worksheet.getCell("AA4").value  = "Realisasi";

                [3, 4].forEach((rowNumber) => {
                    worksheet.getRow(rowNumber).eachCell((cell) => {
                        cell.font = { bold: true };
                        cell.alignment = {
                            horizontal: "center",
                            vertical: "middle",
                            wrapText: true,
                        };
                        cell.border = {
                            top: { style: "thin" },
                            left: { style: "thin" },
                            bottom: { style: "thin" },
                            right: { style: "thin" },
                        };
                    });
                });

                worksheet.getRow(3).height = 25;
                worksheet.getRow(4).height = 30;
    
                const titleCell = worksheet.getCell("A1");
                titleCell.value = `KPI - ${getUserName.toUpperCase()}`;
                titleCell.font = {
                    size: 16,
                    bold: true,
                    color: {
                        argb: "FFFFFFFF"
                    }
                };
                titleCell.fill = {
                    type: "pattern",
                    pattern: "solid",
                    fgColor: {
                        argb: "FF1B499D"
                    }
                };
                titleCell.alignment = {
                    horizontal: "center",
                    vertical: "middle"
                };
    
                worksheet.getRow(1).height = 30;
    
                const allDetailTickets: Ticket[] = [];
                (data ?? []).forEach((kpi: any, index: number) => {
                    const userDetails = (kpi.kpi_detail ?? []).filter(
                        (detail: any) => detail.fk_user_id?.id === user.id
                    );

                    const getRealization = (month: number) => {
                        return userDetails.filter((detail: any) => {
                            const closedAt = detail.fk_ticket_id?.closed_at;

                            if(!closedAt) return false;

                            const date = new Date(closedAt);

                            return (
                                date.getFullYear() === new Date().getFullYear() && date.getMonth() + 1 === month
                            );
                        }).length;
                    };

                    const getTotalTickets = (month: number) => {
                        return userDetails.filter((detail: any) => {
                            const reportDate = detail.fk_ticket_id?.report_date;

                            if(!reportDate) return false;

                            const date = new Date(reportDate);

                            return (
                                date.getFullYear() === new Date().getFullYear() && date.getMonth() + 1 === month
                            );
                        }).length;
                    }

                    const realizationPerYear = Array.from(
                        { length: 12 },
                        (_, i) => getRealization(i + 1)
                    ).reduce((total, value) => total+ value, 0);

                    const row = worksheet.addRow({
                        no: index + 1,
                        key_performance_indicators: kpi.name,
                        realisasi_per_tahun: realizationPerYear,

                        total_ticket_januari: getTotalTickets(1),
                        realisasi_januari: getRealization(1),

                        total_ticket_februari: getTotalTickets(2),
                        realisasi_februari: getRealization(2),

                        total_ticket_maret: getTotalTickets(3),
                        realisasi_maret: getRealization(3),

                        total_ticket_april: getTotalTickets(4),
                        realisasi_april: getRealization(4),

                        total_ticket_mei: getTotalTickets(5),
                        realisasi_mei: getRealization(5),

                        total_ticket_juni: getTotalTickets(6),
                        realisasi_juni: getRealization(6),

                        total_ticket_juli: getTotalTickets(7),
                        realisasi_juli: getRealization(7),

                        total_ticket_agustus: getTotalTickets(8),
                        realisasi_agustus: getRealization(8),

                        total_ticket_september: getTotalTickets(9),
                        realisasi_september: getRealization(9),

                        total_ticket_oktober: getTotalTickets(10),
                        realisasi_oktober: getRealization(10),

                        total_ticket_november: getTotalTickets(11),
                        realisasi_november: getRealization(11),

                        total_ticket_desember: getTotalTickets(12),
                        realisasi_desember: getRealization(12),
                    });
    
                    row.eachCell((cell) => {
                        cell.border = {
                            top: { style: 'thin' },
                            left: { style: 'thin' },
                            bottom: { style: 'thin' },
                            right: { style: 'thin' }
                        },
                        cell.alignment = {
                            vertical: "middle",
                            horizontal: "center",
                            wrapText: true
                        };
                    });

                    const detailTickets: Ticket[] = userDetails
                        .filter((detail: any) => detail.fk_ticket_id?.closed_at)
                        .map((detail: any) => detail.fk_ticket_id);
                    allDetailTickets.push(...detailTickets);
                });

                // START: GRAND TOTAL COUNTER
                const firstDataRow = 5;
                const grandTotalRowCounter = worksheet.rowCount + 2;
                const lastDataRow = grandTotalRowCounter - 1;

                worksheet.mergeCells(`A${grandTotalRowCounter}:B${grandTotalRowCounter}`);
                worksheet.getCell(`A${grandTotalRowCounter}`).value = "Total";
                worksheet.getRow(grandTotalRowCounter).height = 25;

                let yearlyTotal = 0;
                for(let rowNumber = firstDataRow; rowNumber <= lastDataRow; rowNumber++) {
                    yearlyTotal += Number(worksheet.getCell(`C${rowNumber}`).value ?? 0);
                }

                worksheet.getCell(`C${grandTotalRowCounter}`).value = yearlyTotal

                for(let colNumber = 4; colNumber <= 27; colNumber++) {
                    let total = 0;

                    for(let rowNumber = firstDataRow; rowNumber <= lastDataRow; rowNumber++) {
                        total += Number(worksheet.getCell(rowNumber, colNumber).value ?? 0);
                    }

                    worksheet.getCell(grandTotalRowCounter, colNumber).value = total;
                }

                worksheet.getRow(grandTotalRowCounter).eachCell({ includeEmpty: true }, (cell) => {
                    cell.font = { bold: true },
                    cell.alignment = {
                        vertical: "middle",
                        horizontal: Number(cell.col) <= 2 ? "left" : "center",
                        wrapText: true
                    },
                    cell.border = {
                        bottom: { style: "thin" },
                        left: { style: "thin" },
                        right: { style: "thin" },
                        top: { style: "thin" },
                    }
                });
                // END: GRAND TOTAL COUNTER

                // START: Detail Ticket
                const sortedTickets = [...allDetailTickets].sort(
                    (a, b) =>
                        new Date(a.closed_at).getTime() -
                        new Date(b.closed_at).getTime()
                );

                // Grouping berdasarkan bulan dan tahun
                const groupedTickets: Record<string, Ticket[]> = {};

                sortedTickets.forEach((ticket) => {
                    const date = new Date(ticket.closed_at);

                    const monthYear = date.toLocaleDateString("en-US", {
                        month: "long",
                        year: "numeric"
                    });

                    if (!groupedTickets[monthYear]) {
                        groupedTickets[monthYear] = [];
                    }

                    groupedTickets[monthYear].push(ticket);
                });

                // Tentukan posisi setelah Grand Total
                let detailTicketCounterRow = worksheet.rowCount + 2;

                // Judul Detail Ticket
                worksheet.getCell(`A${detailTicketCounterRow}`).value =
                    "Detail Ticket";

                worksheet.getCell(`A${detailTicketCounterRow}`).font = {
                    bold: true,
                    size: 12
                };

                detailTicketCounterRow += 1;

                // Render setiap bulan
                Object.entries(groupedTickets).forEach(
                    ([monthYear, tickets]) => {

                        // Header bulan
                        worksheet.mergeCells(
                            `A${detailTicketCounterRow}:D${detailTicketCounterRow}`
                        );

                        const monthCell = worksheet.getCell(
                            `A${detailTicketCounterRow}`
                        );

                        monthCell.value = monthYear;
                        monthCell.font = { bold: true };

                        monthCell.alignment = {
                            horizontal: "center",
                            vertical: "middle"
                        };

                        monthCell.border = {
                            top: { style: "thin" },
                            left: { style: "thin" },
                            bottom: { style: "thin" },
                            right: { style: "thin" }
                        };

                        detailTicketCounterRow++;

                        // Header kolom
                        worksheet.getCell(
                            `A${detailTicketCounterRow}`
                        ).value = "Ticket Title";

                        worksheet.getCell(
                            `B${detailTicketCounterRow}`
                        ).value = "Report Date";

                        worksheet.getCell(
                            `C${detailTicketCounterRow}`
                        ).value = "Closed Date";

                        worksheet.getCell(
                            `D${detailTicketCounterRow}`
                        ).value = "Category";

                        [1, 2, 3, 4].forEach((col) => {
                            const cell = worksheet.getCell(
                                detailTicketCounterRow,
                                col
                            );

                            cell.font = { bold: true };

                            cell.alignment = {
                                horizontal: "center",
                                vertical: "middle"
                            };

                            cell.border = {
                                top: { style: "thin" },
                                left: { style: "thin" },
                                bottom: { style: "thin" },
                                right: { style: "thin" }
                            };
                        });

                        detailTicketCounterRow++;

                        // Data ticket
                        tickets.forEach((ticket) => {

                            worksheet.getCell(
                                `A${detailTicketCounterRow}`
                            ).value = ticket.ticket_title;

                            worksheet.getCell(
                                `B${detailTicketCounterRow}`
                            ).value = new Date(ticket.report_date);

                            worksheet.getCell(
                                `B${detailTicketCounterRow}`
                            ).numFmt = "dd mmmm yyyy";

                            worksheet.getCell(
                                `C${detailTicketCounterRow}`
                            ).value = new Date(ticket.closed_at);

                            worksheet.getCell(
                                `C${detailTicketCounterRow}`
                            ).numFmt = "dd mmmm yyyy";

                            worksheet.getCell(
                                `D${detailTicketCounterRow}`
                            ).value = ticket.fk_category_id?.name;

                            [1, 2, 3, 4].forEach((col) => {
                                const cell = worksheet.getCell(
                                    detailTicketCounterRow,
                                    col
                                );

                                cell.alignment = {
                                    horizontal: "left",
                                    vertical: "middle",
                                    wrapText: true
                                };

                                cell.border = {
                                    top: { style: "thin" },
                                    left: { style: "thin" },
                                    bottom: { style: "thin" },
                                    right: { style: "thin" }
                                };
                            });

                            detailTicketCounterRow++;
                        });
                        // Spasi antarbulan
                        detailTicketCounterRow++;
                    }
                );
                // END: Detail Ticket
            }
            // END: ROW REALIZATION
        });
        // END: USER SHEET

        const buffer = await workbook.xlsx.writeBuffer();
        const blob = new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
        saveAs(blob, `KPI Point-${new Date().getTime()}.xlsx`);
    }

    useEffect(() => {
        const timeout = setTimeout(() => {
            setDebouncedSearch(ticketSearch);
            setDebouncedTicketNoSearch(ticketNoSearch);
            setDebouncedTicketTitleSearch(ticketTitleSearch);
        }, 300);

        return () => clearTimeout(timeout);
    }, [ticketSearch, ticketNoSearch, ticketTitleSearch]);

    useEffect(() => {
        if(detailTicketOpen && userTickets.length > 0) {
            setActiveStatusId(userTickets[0].id);
        }
    }, [detailTicketOpen, userTickets]);

    useEffect(() => {
        const storedName = localStorage.getItem("username");
        if(storedName) {
            setUsername(storedName);
        }
    }, []);

    return (
        <>
            <section className={Styles['main-content']}>
                <section className={Styles['content-header']}>
                    <section className={Styles['filter']}>
                        <InputText type="text" name="search" id="search" placeholder="Search..." value={globalFilter ?? ""} onChangeInput={(e) => setGlobalFilter(e.target.value)} />
                        <Buttons label="" func="refresh" btnTitle="Refresh" onClick={() => refetch()} />
                    </section>
                    <section className={Styles['buttons-section']}>
                        <Buttons label="Export Excel" func="export-excel" btnTitle="Export Excel" onClick={exportKPI} />
                        <Buttons label="New KPI Point" func="add-desktop" onClick={handleModalCreate} btnTitle="New KPI Point" />
                        <Buttons label="" func="add-mobile" onClick={handleModalCreate} btnTitle="New KPI Point" />
                    </section>
                </section>
                <section className={Styles['content-body']}>
                    {isFetching && !isLoading && (
                        <section style={{ fontSize: "12px", marginBottom: "10px" }}>
                            Refreshing...
                        </section>
                    )}
                    <div style={{ flex: '1', display: 'flex', flexDirection: "column", gap: "16px" }}>
                        <DataTables
                            table={table}
                        />
                    </div>
                </section>
            </section>

            <KpiModal
                open={open}
                mode={mode}
                data={selected}
                onClose={() => {
                    setOpen(false);
                }}
                onSubmit={handleCreate}
                onUpdate={handleUpdate}
                validation={(fieldError)}
            />
            <ConfirmModal
                open={confirmOpen}
                onClose={() => setConfirmOpen(false)}
                onConfirm={() => deleteID && handleDelete(deleteID)}
                isTicket={false}
                message="Deleted data is permanent and cannot be retrieved!"
                label="Are you sure?"
                btnCancel="Cancel"
                btnYes="Yes"
            />
            <KpiDetailModal
                open={detailOpen}
                kpiId={selectedID}
                onClose={() => setDetailOpen(false)}
                unregisterTickets={unregisteredTickets}
                registerTickets={registeredTickets}
                onRegister={handleRegister}
                onUnregister={handleUnregister}
                onSearch={handleTicketSearch}
            />

            <KpiDetailTicket
                open={detailTicketOpen}
                onClose={() => setDetailTicketOpen(false)}
                data={userTickets}
                dataKPI={data}
                activeStatusId={activeStatusId}
                ticketTitleSearch={(title) => setTicketTitleSearch(title)}
                ticketNoSearch={(no_ticket) => setTicketNoSearch(no_ticket)}
                getChangeTicketInfo={handleChangeKPI}
            />
        </>
    );
}