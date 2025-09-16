'use client'
import { Select, SelectProps } from "flowbite-react";
import { ReactNode } from "react";
import "./css/SingleSelectCustom.scss";

type NameValuePair = {
    key: string,
    value: string
};


interface SingSelectCustomProps extends SelectProps {
    label?: string,
    labelstyle?: "font-bold" | "font-normal" | "font-light" | "font-semibold",
    width?: "w-full",
    isvalid?: string,
    invalidmessage?: ReactNode,
    items?: NameValuePair[],
    placeholder?: string,
    mode?: "static" | "dynamic"
}

export function SingleSelectCustom(props: SingSelectCustomProps) {
    const {onChange, mode = "static", items = []} = props;

    const itemList : NameValuePair[] = mode === "static" ? items : [];

    return (
        <div className={"block " + `${props.width ? props.width : ""}`}>
            <div className="mb-1 block">
                <label className={props.labelstyle + " text-size-base"}>{props.label}</label>
            </div>
            <Select value={props.value ? props.value : ""} onChange={onChange ? onChange : ()=>{}} {...props}>
                <option value="" disabled className="text-size-base">
                    {props.placeholder ? props.placeholder : "Select an option"}
                </option>
                {itemList.map((item: NameValuePair) => (
                    <option key={item.key} value={item.key} className="text-size-base">{item.value}</option>
                ))}
            </Select>
        </div>
    );
}
