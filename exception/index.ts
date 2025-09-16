export enum HttpStatusCode {
    OK = 200,
    UNAUTHORIZED = 401,
    BAD_REQUEST = 400,
    NOT_FOUND = 404,
    INTERNAL_SERVER_ERROR = 500,
    FORBIDDEN = 403,
}

export class HttpError extends Error {
    statusCode : HttpStatusCode;
    errorCode: string;
    constructor({statusCode, message, errorCode} : {statusCode: HttpStatusCode, message: string, errorCode: string}) {
        super(message);
        this.statusCode = statusCode
        this.errorCode = errorCode;
    }
}