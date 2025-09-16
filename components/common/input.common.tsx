'use client'
import { TextInput, TextInputProps } from "flowbite-react";
import { ReactNode } from "react";

interface Props extends TextInputProps {
    label?: string,
    labelstyle?: "font-bold" | "font-normal" | "font-light" | "font-semibold",
    width?: "w-full",
    isvalid?: string,
    invalidmessage?: ReactNode
    value: string | number
}

export function InputFieldCustom(props: Props) {
    const { onChange } = props;

    return (
        <div className={"block " + `${props.width ? props.width : ""}`}>
            <label className={props.labelstyle + " text-size-base"}>{props.label}</label>
            <TextInput
                {...props}
                color={props.isvalid == "false" ? "failure" : props.color}
                onChange={onChange || (() => { })}
                helperText={props.isvalid == "false" ? 
                <>
                    {props.invalidmessage}
                </> :
                    <></>
                }
            />
        </div>
    )
}