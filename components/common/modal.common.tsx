
"use client";

import { Modal } from "flowbite-react";
import { Dispatch, ReactNode, SetStateAction} from "react";

interface ModalCustomProps {
    isOpen: boolean,
    setIsOpen: Dispatch<SetStateAction<boolean>>,
    children?: ReactNode
    title?: string
}
export function ModalCustom({ isOpen, setIsOpen, children, title }: ModalCustomProps) {

    return (
        <>
            {/* <Button onClick={() => setIsOpen(true)}>Toggle modal</Button> */}
            <Modal 
            show={isOpen} 
            onClose={() => {
                setIsOpen(false);
            }}>
                <Modal.Header>{title}</Modal.Header>
                <Modal.Body>
                    {children}
                </Modal.Body>
                {/* <Modal.Footer>
                    <Button color="red" onClick={() => setIsOpen(false)}>I accept</Button>
                    <Button color="gray" onClick={() => setIsOpen(false)}>
                        Decline
                    </Button>
                </Modal.Footer> */}
            </Modal>
        </>
    );
}
