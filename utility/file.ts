// Constants
const CHUNK_SIZE = 10 * 1024 * 1024; // 10MB
const MAX_RETRIES = 3;

// Message type
export type MessageType = "text" | "image" | "file" | "video" | "audio";

// Function to send a file chunk with retry support
async function sendChunkWithAck({
    chatChannel,
    message,
    file,
    startByte,
    messageType,
    retries = 0
}: {
    chatChannel: any,
    message: any,
    file: File,
    startByte: number,
    messageType: MessageType,
    retries?: number;
}): Promise<void> {
    return new Promise((resolve, reject) => {
        const chunk = file.slice(startByte, startByte + CHUNK_SIZE);
        const reader = new FileReader();

        reader.onload = async (event) => {
            const arrayBuffer = event.target?.result;
            if (!arrayBuffer) return reject(new Error("Chunk read failed"));

            chatChannel.emit(
                "sendMessage",
                {
                    ...message,
                    data: {
                        type: messageType,
                        data: message.data,
                        fileContent: arrayBuffer,
                        fileName: file.name,
                        startByte
                    }
                },
                async (response: { isCompleted: boolean; error?: string }) => {
                    if (response.error) {
                        if (retries < MAX_RETRIES) {
                            console.warn(`Retry ${retries + 1} for chunk at ${startByte}`);
                            await sendChunkWithAck({ chatChannel, message, file, startByte, messageType, retries: retries + 1 });
                            return resolve();
                        }
                        return reject(new Error(response.error));
                    }

                    if (startByte + CHUNK_SIZE >= file.size || !response.isCompleted) {
                        return resolve(); // Last chunk sent
                    }

                    // Send next chunk
                    await sendChunkWithAck({
                        chatChannel,
                        message,
                        file,
                        startByte: startByte + CHUNK_SIZE,
                        messageType
                    });
                    resolve();
                }
            );
        };

        reader.onerror = (e) => {
            reject(new Error("FileReader error: " + (e as any).message));
        };

        reader.readAsArrayBuffer(chunk);
    });
}

// Entry function
export function sendLargeFile({
    chatChannel,
    message,
    file,
    messageType
}: {
    chatChannel: any,
    message: any,
    file: File,
    messageType: MessageType;
}) {
    if (!file || file.size === 0) {
        console.error("Invalid file");
        return;
    }

    sendChunkWithAck({ chatChannel, message, file, startByte: 0, messageType })
        .then(() => {
            console.log("File upload completed successfully");
        })
        .catch((err) => {
            console.error("File upload failed:", err.message);
        });
}
