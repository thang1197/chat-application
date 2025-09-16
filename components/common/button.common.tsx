
"use client";
import { Button, ButtonProps } from "flowbite-react";
import { ReactNode, useState } from "react";
// import { AiOutlineLoading } from "react-icons/ai";
import "./css/ButtonWithIcon.scss";
import { cn } from "@utility";

interface ButtonWithIconProps extends ButtonProps {
    icon?: ReactNode
    text?: string
    className?: string
}

export function ButtonWithIcon(props: ButtonWithIconProps) {
    const [isProcessing, setIsProcessing] = useState<boolean>(false);

    return (
        <div>
            <Button
                {...props}
                className={cn("w-[100%] ", `${props.className}`)}
                disabled={isProcessing || props.disabled}
                onClick={async (e) => {
                    if (props.onClick) {
                        setIsProcessing(true);
                        try {
                            await props.onClick(e);
                        } finally {
                            setIsProcessing(false);
                        }
                    }
                }}>
                {isProcessing ? <div className="mx-1 h-5 w-5 animate-spin" /> : (
                    <>
                        {props.icon ? <div className="mx-1 h-5 w-5">{props.icon}</div> : <></>}
                    </>
                )}
                {props.text}
                {props.children}
            </Button>
        </div>

    );
}
