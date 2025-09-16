import { AcknowledgeMessageSend, ChatEvent } from "../context/chat-channel";
import { connectSocketIO } from "../service/socketio.service";

const NUM_CLIENTS = 200;         // how many clients to simulate
const MESSAGE_INTERVAL = 1000;   // ms between each message per client

const socket = connectSocketIO({
    url: '',
    token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VybmFtZSI6InRoYW5nbGgxIiwicm9sZSI6IkFETUlOIiwiaWF0IjoxNzU1NzQ2MzA4LCJleHAiOjE3NTU3NDk5MDh9.e3v6E3_c4UqFJa6zd_reFbhsdCvuRigbhTb2rOvEHBc',
    namespace: 'chat'
});
const payload = {
  "_id": "",
  "senderId": "thanglh1",
  "data": {
    "type": "text",
    "data": "test",
    "isCompleted": false,
    "startByte": 0,
    "filePath": "",
    "fileName": ""
  },
  "receiverId": "thanglh",
  "messageType": "USER",
  "createdDate": "2025-08-21T04:23:03.525Z",
  "status": "PENDING",
  "chatId": "68956e96b9d24dac61e0eba0"
};

let countSuccess = 0;
for (let i = 0; i < NUM_CLIENTS; i++) {
    setTimeout(() => {
        socket?.emit(ChatEvent.SendMessage, payload, (response: AcknowledgeMessageSend) => {
            if(response.isCompleted){
                countSuccess++;
            }
        });
    }, MESSAGE_INTERVAL * i);
}