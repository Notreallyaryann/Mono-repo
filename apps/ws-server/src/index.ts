// import { WebSocketServer } from "ws";
// import {client} from "@repo/db/client"
// const server=new WebSocketServer({
//     port:3001
// })


// server.on("connection",async(socket)=>{
// const res=await client.user.create({
//     //dump something random for testing
//     data:{
//         username:Math.random().toString(),
//         password:Math.random().toString()
//     }
// })
// console.log(res)


// socket.send("Hi there you are connected to the server")
// })

import { WebSocketServer, WebSocket } from "ws";

const wss = new WebSocketServer({ port: 8080 });

interface User {
    socket: WebSocket;
    room: string;
}

let allSockets: User[] = [];

wss.on("connection", (socket) => {

    socket.on("message", (message) => {
        const parsedMessage = JSON.parse(message.toString());

        // Join room
        if (parsedMessage.type === "join") {
            console.log("user joined room " + parsedMessage.payload.roomId);
            allSockets.push({
                socket,
                room: parsedMessage.payload.roomId
            });
        }

        // Chat message
        if (parsedMessage.type === "chat") {
            console.log("user wants to chat");

            // Find sender's room
            let currentUserRoom: string | null = null;
            for (let i = 0; i < allSockets.length; i++) {
                const user = allSockets[i]!; 
                if (user.socket === socket) {
                    currentUserRoom = user.room;
                    break; 
                }
            }

            if (!currentUserRoom) return; 

            // Send message to everyone in the same room
            for (let i = 0; i < allSockets.length; i++) {
                const user = allSockets[i]!; 
                if (user.room === currentUserRoom && user.socket.readyState === WebSocket.OPEN) {
                    user.socket.send(parsedMessage.payload.message);
                }
            }
        }

    });

});



