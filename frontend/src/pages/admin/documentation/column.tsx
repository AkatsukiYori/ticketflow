import { createColumnHelper } from "@tanstack/react-table";
import { Buttons } from "../../../components/buttons/Button";
import Styles from "../../../components/datatables/datatable.module.css";
import "react-medium-image-zoom/dist/styles.css";

type Documentation = {
    id: number;
    category_id: number;
    title: string;
    description: string;
    documentation_files: {
        filename: string
    };
}

const columnHelper = createColumnHelper<Documentation>();

export const columns = (
    onEdit: (data: Documentation) => void,
    onDelete: (id: number) => void,
    onDetail: (id: number) => void,
) => [
    columnHelper.display({
        id: "no",
        header: "No",
        size: 10,
        cell: ({ row }) => row.index + 1
    }),
    columnHelper.accessor("title", {
        header: "Title",
        size: 200
    }),
    columnHelper.accessor("description", {
        header: "Description",
        size: 400,
        cell: ({ row }) => {
            const data = row.original;
            const desc = data.description;
            const limit = 100;

            const truncateText = desc.length > limit ?
                `${desc.slice(0, limit)}...` :
                desc;

            return (
                truncateText
            );
        }
    }),
    columnHelper.display({
        id: "actions",
        header: "Actions",
        size: 60,
        cell: ({ row }) => {
            const data = row.original;

            return (
                <div className={Styles['table-actions']}>
                    <Buttons label="" func="edit" onClick={() => onEdit(data)} btnTitle="Edit" />
                    <Buttons label="" func="delete" onClick={() => onDelete(data.id)} btnTitle="Delete" />
                    <Buttons label="" func="detail" onClick={() => onDetail(data.id)} btnTitle="Detail" />
                </div>
            );
        }
    })
];
