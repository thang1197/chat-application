export enum ActionErrorCode {
    SUCCESS = "EX00",
    ERROR = "EX99"
};

export type ActionResult <T =any> = {
    errorCode: ActionErrorCode,
    data: T
};