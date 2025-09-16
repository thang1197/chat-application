import { io, Socket } from "socket.io-client";

const isServer = typeof window === "undefined";
const WEBSOCKET_URL = isServer ? process.env.WEBSOCKET_URL : process.env.NEXT_PUBLIC_WEBSOCKET_URL;

export const connectSocketIO = ({url, token, namespace} : {url : string, token : string, namespace: string}) : Socket | null=> {
    try {
        console.log(`Channel ${namespace}`);
        const socket = io(`${WEBSOCKET_URL}/${namespace}`, {
            auth: {
                token: token
            },
            // transports: ["websocket"]
        });

        socket.on("disconnect", (data) => {
            console.log(`${namespace} DISCONNECT REASON: `, data);
            socket?.disconnect();
            throw new Error("Disconnect error: " + data);
        })

        socket.on("connect_successfully", (data) => {
            console.log(`${namespace} CONNECT SUCCESSFULLY: `, data);
            socket?.emit('connected');
        })

        socket.on("connect_error", err => {
            console.log(`${namespace} CONNECTION ERROR: `, err);
            socket?.close();
            throw new Error("Connection error: " + err);
        })

        return socket;
    } catch (error) {
        console.log("Connection SocketIO Error: ", error);
        throw new Error("Connection SocketIO Error: " + error);
    }
}
