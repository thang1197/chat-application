export type SocketEvent<TPayload, TCallback>= {
    payload: TPayload;
    cb?: (params: TCallback) => void
}