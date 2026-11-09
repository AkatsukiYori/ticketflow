import Styles from "./changeKpiModal.module.css";
import { Buttons } from "../buttons/Button";
import { useState } from "react";

type Props = {
    open: boolean;
    onClose: () => void;
    onClick: (
        kpi_id: number,
    ) => void;
    dataKPI: any;
}

export default function ChangeKpiModal({ open, onClose, dataKPI, onClick } : Props) {
    const [selected, setSelected] = useState<number | null>(null);

    if(!open) return null;

    return (
        <section className={`${Styles['modal-overlay']} ${open ? Styles['modal-overlay-show'] : "hide"}`}>
            <section className={`${Styles['modal-popup']} ${open ? Styles['modal-popup-show'] : "hide"}`}>
                <div className={Styles['modal-header']}>
                    <h2>Change KPI</h2>
                    <Buttons label="X" func="header-close" btnTitle="Close" onClick={onClose} />
                </div>
                <div className={Styles['modal-body']}>
                    <div>
                        <h3>Select the target KPI for the tickets you want to transfer.</h3>
                    </div>
                    <div className={Styles['card-lists']}>
                        {dataKPI.map((item: any) => (
                            <div
                                key={item.id}
                                className={`${Styles['card']} ${
                                    selected === item.id ? `${Styles['selected']}` : ""
                                }`}
                                onClick={() => setSelected(item.id)}
                            >
                                <div className={Styles['card-radio']}>
                                    <input
                                        type="radio"
                                        name="kpi_options"
                                        value={item.id}
                                        checked={selected === item.id}
                                        onChange={() => setSelected(item.id)}
                                    />

                                    <span className={Styles['radio-custom']}></span>
                                </div>
                                    <div
                                        className={Styles['card-information']}
                                    >
                                        <p>{item.name}</p>
                                    </div>
                            </div>
                        ))}
                    </div>
                </div>
                <div className={Styles['modal-footer']}>
                    <Buttons
                        label="Cancel"
                        btnTitle="Cancel"
                        func="cancel"
                        onClick={onClose}
                    />
                    <Buttons
                        btnTitle="Change"
                        label="Change"
                        func="submit"
                        onClick={() => {
                            if(selected === null) return;
                            onClick(selected);
                        }}
                    />
                </div>
            </section>
        </section>
    );
}