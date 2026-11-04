import { Buttons } from "../../buttons/Button";
import Styles from "./documentationModal.module.css";
import Zoom from "react-medium-image-zoom";

type Props = {
    open: boolean;
    data: any;
    onClose: () => void;
}

export default function DetailDocumentationModal({ open, data, onClose } : Props) {
    if(!open) return null;

    return (
        <section className={`${Styles['modal-overlay']} ${open ? Styles['modal-overlay-show'] : "hide"}`}>
            <section className={`${Styles['modal-popup']} ${open ? Styles['modal-popup-show'] : "hide"}`}>
                <div className={Styles['modal-header']}>
                    <h2>Detail</h2>
                    <Buttons label="X" func="header-close" btnTitle="Close" onClick={onClose} />
                </div>
                <div className={Styles['modal-body']}>
                    <div>
                        <h3>{data.title?.toUpperCase()}</h3>
                        <p>{data.description}</p>
                    </div>
                    <div>
                        <h4
                            style={{
                                marginBottom: 0
                            }}
                        >
                            Attachment
                        </h4>
                        {data?.documentation_files?.filename ?
                            <>
                                <Zoom>
                                    <img
                                        src={`${import.meta.env.VITE_API_URL}/uploads/documentation/${data?.documentation_files?.filename}`}
                                        alt="Attachment"
                                        width="100%"
                                        height={400}
                                        style={{ objectFit: "contain" }}
                                    />
                                </Zoom>
                            </>
                        : "No Attachment"}
                    </div>
                </div>
                <div className={Styles['modal-footer']}>
                    <Buttons label="Cancel" btnTitle="Cancel" func="cancel" onClick={onClose} />
                </div>
            </section>
        </section>
    );
}