import {
  createMessage,
  getRoomMembers,
  delivaredAllMessageStatus,
  updateMessageSeenStatusByChatID,
  updateMessageSeenStatusByRoomID,
  unreadChatCount,
  userLogStatus,
  updateMessageByChatID,
  deleteMessageByChatID
} from "../utlis/chatservices";

import { sendPushNotification } from "../utlis/push-notification"; 

export const socketHandler = async (socket) => {
  console.log("Authenticated");

  socket.join(socket.decoded.id);

  socket.emit("connected", socket.decoded.id);

  let userStatus = await userLogStatus(socket.decoded.id, true);
 //// Message Seen //////////
 socket.on("messageSeen", async (chat) => {
    let res = await updateMessageSeenStatusByChatID(chat.id, socket.decoded.id);
  });


  // Room ALL Message Seen //
  socket.on("roomAllMessageSeen", async (room) => {
    let res = await updateMessageSeenStatusByRoomID(room.id, socket.decoded.id);
    unreadCount = await unreadChatCount(socket.decoded.id);
    socket.emit("unreadChatCount", unreadCount);
  });


  // create Message
  socket.on("createMessage", async (data) => {
    var createMessageData = {
      message: data.message,
      author: data.author,
      chatRoomId: data.chatRoomId,
    };

    if (data?.file) {
      createMessageData["file"] = data.file;
      createMessageData["fileType"] = data.fileType;
    }

    var newMessage = await createMessage(createMessageData);
    if (newMessage) {
      newMessage = JSON.stringify(newMessage);
      newMessage = JSON.parse(newMessage);
    }

    var allMembers = await getRoomMembers(data.chatRoomId);

    if (String(allMembers.userDetail.id) != String(data.author)) {
      socket.to(allMembers.userDetail.id).emit("newMessage", newMessage);
      unreadCount = await unreadChatCount(allMembers.userDetail.id);
      socket
        .to(allMembers.userDetail.id)
        .emit("unreadChatCount", unreadCount);
    }

    if (String(allMembers.yachtOwnerDetail.id) != String(data.author)) {
      socket.to(allMembers.yachtOwnerDetail.id).emit("newMessage", newMessage);
      unreadCount = await unreadChatCount(allMembers.yachtOwnerDetail.id);
      socket
        .to(allMembers.yachtOwnerDetail.id)
        .emit("unreadChatCount", unreadCount);

      //  send push notification
      let notification = {
        path: "chat/" + newMessage.chatRoomId,
        title: newMessage.autherDetail.firstName.toString(),
        subTitle: newMessage.message,
        userId: allMembers.yachtOwnerDetail?.id,
        admin: false,
        data: { path: "chat" },
      };
      sendPushNotification(notification);
    }
  });

  socket.on("updateMessage", async (data) => {
    await updateMessageByChatID(data)
  })

  socket.on("deleteMessage", async (data) => {
    await deleteMessageByChatID(data)
  })


  //// Message Seen //////////
  socket.on("checkOnline", async (data) => {
    var allMembers = await getRoomMembers(data.chatRoomId);

    if (String(allMembers.trainerDetail.id) === String(socket.decoded.id)) {
      let obj = {
        id: allMembers.customerDetail.id,
        isOnline: allMembers.customerDetail.isOnline,
        offlineTime: allMembers.customerDetail.offlineTime,
      };
      socket.emit("userStatusUpdate", obj);
    }
    if (String(allMembers.customerDetail.id) === String(socket.decoded.id)) {
      let obj = {
        id: allMembers.trainerDetail.id,
        isOnline: allMembers.trainerDetail.isOnline,
        offlineTime: allMembers.trainerDetail.offlineTime,
      };
      socket.emit("userStatusUpdate", obj);
    }
  });


  let unreadCount = await unreadChatCount(socket.decoded.id);
  socket.emit("unreadChatCount", unreadCount);

  // Update userStatus
  socket.on("disconnect", async function () {
    console.log("Got disconnect!");
    let userStatus = await userLogStatus(socket.decoded.id, false);
    // socket.emit("userStatusUpdate", userStatus);
  });

  socket.on("join chat", (room) => {
    console.log("joined");
    socket.join(room);
    // console.log("user Joined Room : " ,room)
  });


};
