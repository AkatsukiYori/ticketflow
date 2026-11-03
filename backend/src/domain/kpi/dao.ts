import prisma from "../../prisma"
import * as KpiDTO from "../../dtos/kpi/kpi_dto";
import { Prisma } from "@prisma/client";

export const GetAllKpiDAO = async () => {
    const data = await prisma.kpi.findMany({
        select: {
            id: true,
            name: true,
            weight: true,
            formula: true,
            target_status: true,
            verificator: true,
            year_target: true,
            kpi_description: {
                select: {
                    id: true,
                    description: true
                }
            },
            kpi_detail: {
                where: {
                    deleted_at: null
                },
                select: {
                    created_at: true,
                    fk_ticket_id: {
                        select: {
                            id: true,
                            ticket_no: true,
                            ticket_title: true,
                            report_date: true,
                            closed_at: true,
                            fk_category_id: {
                                select: {
                                    name: true
                                }
                            }
                        }
                    },
                    fk_user_id: {
                        select: {
                            id: true,
                            username: true
                        }
                    }
                }
            },
            kpi_realization: {
                where: {
                    year: new Date().getFullYear()
                },
                select: {
                    kpi_id: true,
                    year: true,
                    month: true,
                    realization: true
                }
            }
        },
        where: {
            deleted_at: null
        },
        orderBy: {
            created_at: "desc"
        }
    });
    return data;
}

export const CheckTicketDAO = async (user: number, ticketTitle: string) => {
    const data = await prisma.tickets.findMany({
        select: {
            id: true,
            ticket_title: true,
            problem: true,
            report_date: true,
            status: true
        },
        where: {
            assign_to: user,
            closed_at: {
                not: null
            },
            ...(ticketTitle && {
                ticket_title: {
                    contains: ticketTitle
                }
            }),
            OR: [
                {
                    kpi_detail: {
                        is: null
                    }
                },
                {
                    kpi_detail: {
                        deleted_at: {
                            not: null
                        }
                    }
                }
            ]
        },
        orderBy: {
            created_at: 'desc'
        }
    });

    return data;
}

export const CheckTicketHasKpiDAO = async (kpiID: number, ticketTitle: string) => {
    const data = await prisma.tickets.findMany({
        select: {
            id: true,
            ticket_title: true,
            problem: true,
            report_date: true,
            status: true,
            kpi_detail: {
                select: {
                    id: true,
                    kpi_id: true,
                    user_id: true
                }
            }
        },
        where: {
            closed_at: {
                not: null
            },
            ...(ticketTitle && {
                ticket_title: {
                    contains: ticketTitle
                }
            }),
            kpi_detail: {
                is: {
                    kpi_id: kpiID,
                    deleted_at: null
                }
            }
        }
    });

    return data;
}

export const GetDetailTicketPerUsersDAO = async (
    kpiID: number,
    ticketNo: string,
    ticketTitle: string
) => {
    const data = await prisma.users.findMany({
        select: {
            id: true,
            username: true,
            location: true,
            kpi_detail: {
                where: {
                    deleted_at: null,
                    kpi_id: kpiID,

                    fk_ticket_id: {
                        is: {
                            ...(ticketNo && {
                                ticket_no: {
                                    contains: ticketNo
                                }
                            }),
                            ...(ticketTitle && {
                                ticket_title: {
                                    contains: ticketTitle
                                }
                            })
                        }
                    }
                },
                include: {
                    fk_ticket_id: {
                        select: {
                            ticket_no: true,
                            ticket_title: true,
                            priority: true,
                            report_date: true,
                            closed_at: true,
                            fk_category_id: {
                                select: {
                                    name: true
                                }
                            },
                        }
                    }
                }
            }
        },
        where: {
            role: "admin",
            deleted_at: null
        },
        orderBy: {
            username: "asc"
        }
    });

    return data;
}

export const RegisterTicketDAO = async (tickets: number[], kpi: number, user: number) => {
    await prisma.$transaction(async (tx) => {
        for (const ticketId of tickets) {
            const existingDetail = await tx.detailKpi.findUnique({
                where: {
                    ticket_id: ticketId
                },
                select: {
                    kpi_id: true,
                    deleted_at: true
                }
            });

            if(existingDetail && existingDetail.kpi_id === kpi && existingDetail.deleted_at === null) {
                continue;
            }

            const getTicket = await tx.tickets.findUnique({
                where: {
                    id: ticketId
                },
                select: {
                    closed_at: true,
                }
            });

            if(!getTicket?.closed_at) {
                throw new Error("Ticket was not closed yet.");
            }

            const year = getTicket.closed_at.getFullYear();
            const month = getTicket.closed_at.getMonth() + 1;

            await tx.detailKpi.upsert({
                where: {
                    ticket_id: ticketId
                },
                update: {
                    kpi_id: kpi,
                    user_id: user,
                    created_at: new Date(),
                    deleted_at: null
                },
                create: {
                    kpi_id: kpi,
                    ticket_id: ticketId,
                    user_id: user,
                    created_at: new Date(),
                    deleted_at: null
                }
            });

            await tx.realizationKpi.upsert({
                where: {
                    kpi_id_year_month: {
                        kpi_id: kpi,
                        month: month,
                        year: year
                    }
                },
                update: {
                    realization: {
                        increment: 1
                    },
                    deleted_at: null
                },
                create: {
                    kpi_id: kpi,
                    year: year,
                    month: month,
                    realization: 1,
                    deleted_at: null
                }
            })
        }
    });
}

export const UnregisterTicketDAO = async (tickets: number[], kpi: number) => {
    await prisma.$transaction(async (tx) => {
        for(const ticketId of tickets) {
            const ticket = await tx.tickets.findUnique({
                where: {
                    id: ticketId
                },
                select: {
                    closed_at: true
                }
            });

            const detail = await tx.detailKpi.findFirst({
                where: {
                    ticket_id: ticketId,
                    kpi_id: kpi
                }
            });

            if(!detail) continue;

            if(!ticket?.closed_at) {
                throw new Error(`Ticket was not closed yet.`);
            }

            const year = ticket.closed_at.getFullYear();
            const month = ticket.closed_at.getMonth() + 1;

            await tx.detailKpi.updateMany({
                where: {
                    ticket_id: ticketId,
                    kpi_id: kpi
                },
                data: {
                    deleted_at: new Date()
                }
            });

            await tx.realizationKpi.updateMany({
                where: {
                    kpi_id: kpi,
                    year: year,
                    month: month
                },
                data: {
                    realization: {
                        decrement: 1
                    }
                }
            });
        }
    });
}

export const CreateKpiDAO = async (data: KpiDTO.CreateKpiInput) => {
    const { description, ...kpiData } = data;
    await prisma.$transaction(async (tx) => {
        const kpi = await tx.kpi.create({
            data: {
                ...kpiData
            }
        });

        const descLength = description.length;
        for (let i = 0; i < descLength; i++) {
            await tx.descriptionKpi.create({
                data: {
                    kpi_id: kpi.id,
                    description: description[i] ?? "",
                    created_at: new Date()
                }
            })
        }
    })
}

export const UpdateKpiDAO = async (id: number, data: Partial<KpiDTO.UpdateKpiInput>) => {
    const { description, ...kpiData } = data;

    const filteredData = Object.fromEntries(
        Object.entries(kpiData).filter(([_, v]) => v !== undefined)
    ) as unknown as Prisma.kpiUpdateInput;

    await prisma.$transaction(async (tx) => {
        await tx.kpi.update({
            where: {
                id: id
            },
            data: filteredData
        });

        const oldKPIDesc = await tx.descriptionKpi.findMany({
            where: { kpi_id: id },
            select: {
                id: true
            }
        });

        for(const desc of oldKPIDesc) {
            await tx.descriptionKpi.delete({
                where: { id: desc.id }
            })
        }

        const descLength = description?.length ?? 0;
        for (let i = 0; i < descLength; i++) {
            await tx.descriptionKpi.create({
                data: {
                    kpi_id: id,
                    description: description?.[i] ?? "",
                    created_at: new Date()
                }
            })
        }
    });
}

export const DeleteKpiDAO = async (id: number) => {
    const now = new Date();

    await prisma.$transaction(async (tx) => {
        await tx.descriptionKpi.updateMany({
            where: { kpi_id: id },
            data: { deleted_at: now }
        });

        await tx.realizationKpi.updateMany({
            where: { kpi_id: id },
            data: { deleted_at: now }
        });

        await tx.detailKpi.updateMany({
            where: { kpi_id: id },
            data: { deleted_at: now }
        });

        await tx.kpi.updateMany({
            where: { id: id },
            data: { deleted_at: now }
        })
    })
}