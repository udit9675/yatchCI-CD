const { Chats, ChatRooms, Users } = require("../models");
import { Op } from "sequelize";

//====================> create chat <==========================
export async function createMessage(data) {
  try {
    const newChat = await Chats.create(data);
    const findChatRoomData = await ChatRooms.findOne({
      where: {
        id: data.chatRoomId,
      },
    });

    if (findChatRoomData) {
      await ChatRooms.update(
        {
          lastDateChat: new Date(),
        },
        {
          where: {
            id: data.chatRoomId,
          },
        }
      );
    }

    let msg = await Chats.findAll({
      where: {
        id: newChat.id,
      },
      include: [
        {
          model: Users,
          attributes: [
            "id",
            "userId",
            "firstName",
            "lastName",
            "emailAddress",
            "phoneNumber",
            "userType",
          ],
          as: "autherDetail",
        },
      ],
    });
    return msg[0];
  } catch (error) {
    console.log(error);
    // next(error);s
  }
}

export async function getRoomMembers(roomID, authorId) {
  let chatRoom = await ChatRooms.findOne({
    where: {
      id: roomID,
    },
    include: [
      {
        model: Users,
        attributes: [
          "id",
          "userId",
          "firstName",
          "lastName",
          "emailAddress",
          "phoneNumber",
          "userAvatar",
          "userType",
          "status",
          "isOnline",
          "offlineTime",
        ],
        as: "yachtOwnerDetail",
      },
      {
        model: Users,
        attributes: [
          "id",
          "userId",
          "firstName",
          "lastName",
          "emailAddress",
          "phoneNumber",
          "userAvatar",
          "userType",
          "status",
          "isOnline",
          "offlineTime",
        ],
        as: "userDetail",
      },
    ],
  });

  chatRoom = JSON.stringify(chatRoom);
  chatRoom = JSON.parse(chatRoom);

  return chatRoom;
}

export async function getAllUserChatRoom(userID, page = null, record = null) {
  page = page ? page : 10;
  record = record ? record : 100;

  const checkUser = await Users.findOne({
    where: {
      id: userID,
    },
  });

  if (
    checkUser?.userType === "Admin" ||
    checkUser?.userType === "User" ||
    checkUser?.userType === "Staff"
  ) {
    let room = await ChatRooms.findAll({
      where: {
        userId:userID,
      },
      attributes: [
        "id",
        "userId",
        "yachtOwnerId",
        "type",
        "mute",
        "lastDateChat",
        "createdBy",
        "createdAt",
      ],
      include: [
        {
          model: Users,
          attributes: [
            "id",
            "userId",
            "firstName",
            "lastName",
            "emailAddress",
            "phoneNumber",
            "userAvatar",
            "userType",
            "status",
          ],
          as: "userDetail",
        },
        {
          model: Users,
          attributes: [
            "id",
            "userId",
            "firstName",
            "lastName",
            "emailAddress",
            "phoneNumber",
            "userAvatar",
            "userType",
            "status",
          ],
          as: "yachtOwnerDetail",
        },
      ],
    });
    return room;
  }

  if (checkUser?.userType === "YachtOwner") {
    let room = await ChatRooms.findAll({
      where: {
        yachtOwnerId: userID,
      },
      attributes: [
        "id",
        "userId",
        "yachtOwnerId",
        "type",
        "mute",
        "lastDateChat",
        "createdBy",
        "createdAt",
      ],
      include: [
        {
          model: Users,
          attributes: [
            "id",
            "userId",
            "firstName",
            "lastName",
            "emailAddress",
            "phoneNumber",
            "userAvatar",
            "userType",
            "status",
          ],
          as: "userDetail",
        },
        {
          model: Users,
          attributes: [
            "id",
            "userId",
            "firstName",
            "lastName",
            "emailAddress",
            "phoneNumber",
            "userAvatar",
            "userType",
            "status",
          ],
          as: "yachtOwnerDetail",
        },
      ],
    });
    return room;
  }
}

export async function deleteMessageByChatID(data) {
  let deleteMessage = await Chats.destroy({
    where: {
      id: data.id,
    },
    force: true,
  });

  return deleteMessage;
}

export async function delivaredAllMessageStatus(userID) {
  try {
    let findAllRoombyUser = await ChatRooms.findAll({
      where: {
        [Op.or]: [{ userId: userID }, { yachtOwnerId: userID }],
      },
    });

    for (let index = 0; index < findAllRoombyUser.length; index++) {
      await Chats.update(
        {
          deliveryTimestamp: new Date(),
          userId: userID,
        },
        {
          where: {
            chatRoomId: findAllRoombyUser[index].id,
          },
        }
      );
    }

    return findAllRoombyUser;
  } catch (error) {
    console.log(error);
  }
}

export async function updateMessageSeenStatusByChatID(chatId, userID) {
  try {
    let data = await Chats.update(
      {
        userId: userID,
        seen: true,
        seenTimestamp: new Date(),
      },
      {
        where: {
          id: chatId,
        },
      }
    );
  } catch (error) {
    console.log(error);
  }
}

export async function updateMessageSeenStatusByRoomID(roomId, userID) {
  try {
    let findAllChatByRoom = await Chats.findAll({
      where: {
        chatRoomId: roomId,
      },
      attributes: ["id", "message", "author", "userId"],
    });

    if (findAllChatByRoom.length > 0) {
      findAllChatByRoom = JSON.stringify(findAllChatByRoom);
      findAllChatByRoom = JSON.parse(findAllChatByRoom);
      for (let index = 0; index < findAllChatByRoom.length; index++) {
        if (findAllChatByRoom[index].author !== String(userID)) {
          let data = await Chats.update(
            {
              userId: userID,
              seen: true,
              seenTimestamp: new Date(),
            },
            {
              where: {
                id: findAllChatByRoom[index].id,
              },
            }
          );
        }
      }
    }
  } catch (error) {
    console.log(error);
  }
}

export async function unreadChatCount(userID) {
  try {
    // Check Login  UserType
    const findUserData = await Users.findOne({
      where: {
        id: userID,
      },
      attributes: ["id", "userType"],
    });
    if (
      findUserData?.userType === "Admin" ||
      findUserData?.userType === "Staff" ||
      findUserData?.userType === "User"
    ) {
      const findChatAllRoom = await ChatRooms.findAll({
        where: {
          userId: userID,
        },
      });
      let unreadChatCount = 0;

      if (findChatAllRoom && findChatAllRoom.length > 0) {
        // Count every chatRoom data
        for (let index = 0; index < findChatAllRoom.length; index++) {
          const count = await Chats.count({
            where: {
              chatRoomId: findChatAllRoom[index].id,
              seen: false,
              author: {
                [Op.ne]: userID,
              },
            },
          });
          unreadChatCount += count;
        }
      }

      return unreadChatCount;
    } else {
      const findRoom = await ChatRooms.findOne({
        where: {
          yachtOwnerId: userID,
        },
      });

      if (findRoom) {
        const unreadChatCount = await Chats.count({
          where: {
            chatRoomId: findRoom.id,
            seen: false,
            author: {
              [Op.ne]: userID,
            },
          },
        });

        return unreadChatCount;
      }
    }
  } catch (error) {
    console.log(error);
  }
}

export async function userLogStatus(userID, activeStatus) {
  await Users.update(
    {
      isOnline: activeStatus,
      offlineTime: new Date().toISOString(),
    },
    {
      where: {
        id: userID,
      },
    }
  );

  // const findData = await Users.findAll({
  //   where: {
  //     id: userID,
  //   },
  //   attributes: ["id", "isOnline", "offlineTime"],
  // });

  // return findData[0];
}

export async function updateMessageByChatID(data) {
  try {
    let update = await Chats.update(
      {
        message: data.message,
        updatedAt: new Date(),
      },
      {
        where: {
          id: data.id,
        },
      }
    );
  } catch (error) {
    console.log(error);
  }
}