import {
  createMessage,
  getAllUserChatRoom,
  deleteMessageByChatID,
} from "../utlis/chatservices";
const { sequelize, ChatRooms, Users, Chats } = require("../models");
import { Op } from "sequelize";

//>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>CRUD OF Chat<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<

//============================>Create Chat Api<=============================
export async function createChat(req, res, next) {
  try {
    if (req.file) {
      req.body.file = global.config.chatImagePath + "/" + req.file.filename;
    }
    createMessage(req.body).then((data) => {
      res.status(201).send({
        status: "success",
        message: res.__("Chat.create"),
        data: data,
      });
    });
  } catch (error) {
    console.log(error);
    next(error);
  }
}

//============================>Create Chat Room Api<=============================
export async function createChatRoom(req, res, next) {
  try {
    let userId;
    let yachtOwnerId;

    if (req.user.userType === "Staff" || req.user.userType === "Admin") {
      userId = req.user.id;
    } else {
      userId = req.body.userId;
    }

    if (req.user.userType === "YachtOwner") {
      yachtOwnerId = req.user.id;
    } else {
      yachtOwnerId = req.body.yachtOwnerId;
    }

    getChatRoom(userId, yachtOwnerId).then((data) => {
      let room = JSON.stringify(data);
      room = JSON.parse(room);
      res.status(200).send({
        status: "success",
        data: room,
      });
    });
  } catch (error) {
    console.log(error);
    next(error);
  }
}
//==========================>Get Chat Room<================================
export async function getChatRoom(userId, yachtOwnerId) {
  let ChatRoomID = await ChatRooms.findAll({
    where: {
      userId: userId,
      yachtOwnerId: yachtOwnerId,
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

  if (ChatRoomID.length > 0) return ChatRoomID[0];
  const data = {
    userId: userId,
    yachtOwnerId: yachtOwnerId,
  };

  var ccr = await createRoom(data);

  return ccr;
}

export async function createRoom(data) {
  var newChatRoom = await ChatRooms.create(data);
  var getChatRoomID = await ChatRooms.findOne({
    where: {
      id: newChatRoom.id,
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
  return getChatRoomID;
}

//==========================>Get All User Chat Room<================================
export async function getAllUserChatRooms(req, res, next) {
  try {
    let page = req.query.page ? Number(req.query.page) : 10;
    let record = req.query.record ? Number(req.query.record) : 10;
    getAllUserChatRoom(req.user.id, page, record).then((data) => {
      return res.status(200).send({
        status: "success",
        message: res.__("Chat.allUserChatRoom"),
        total: data.length,
        data: data,
      });
    });
  } catch (error) {
    console.log(error);
    next(error);
  }
}

//==========================>Get Chat By Room Id<================================
export async function getChatByRoomId(req, res, next) {
  let roomID = req.params.roomId;
  try {
    let page = req.query.page ? req.query.page : 1;
    let record = req.query.record ? req.query.record : 0;
    let skip = page > 1 ? (Number(page) - 1) * Number(record) : 0;

    let getChat = await Chats.findAll({
      where: {
        chatRoomId: roomID,
      },
      order: [["id", "ASC"]],
      attributes: [
        "id",
        "message",
        "file",
        "fileType",
        "userId",
        "chatRoomId",
        "deliveryTimestamp",
        "seen",
        "seenTimestamp",
        "author",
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
            "userType",
          ],
          as: "autherDetail",
        },
      ],
    });

    // Check user data
    let userData = await ChatRooms.findOne({
      where: {
        id: roomID,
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
            "isOnline",
            "offlineTime",
            "status",
          ],
          as: "yachtOwnerDetail",
        },
      ],
    });

    userData = JSON.stringify(userData);
    userData = JSON.parse(userData);

    let yachOwnerDetail;

    if (req.user.userType === "Staff" || req.user.userType === "Admin" || req.user.userType === "User") {
      let obj = {
        id: userData?.yachtOwnerDetail.id,
        userId: userData?.yachtOwnerDetail.userId,
        firstName: userData?.yachtOwnerDetail.firstName,
        lastName: userData?.yachtOwnerDetail.lastName,
        emailAddress: userData?.yachtOwnerDetail.emailAddress,
        phoneNumber: userData?.yachtOwnerDetail.phoneNumber,
        userAvatar: userData?.yachtOwnerDetail.userAvatar,
        userType: userData?.yachtOwnerDetail.userType,
        status: userData?.yachtOwnerDetail.status,
        roomId: roomID,
        offlineTime: userData?.yachtOwnerDetail.offlineTime,
        isOnline: userData?.yachtOwnerDetail.isOnline,
      };
      yachOwnerDetail = obj;
    }

    res.status(201).send({
      status: "success",
      yachOwnerDetail: yachOwnerDetail,
      data: getChat,
    });
  } catch (error) {
    console.log(error);
    next(error);
  }
}

//==========================>Delete Chat By chat Id<================================
export async function deleteChatByChatId(req, res, next) {
  try {
    let deletedAll = req.query.all ? true : false;
    const data = await deleteMessageByChatID(
      req.params.chatId,
      req.user.id,
      deletedAll
    );
    if (data == 1) {
      res.status(200).send({
        status: "success",
        message: res.__("Chat.deleted"),
      });
    }
  } catch (error) {
    console.log(error);
    next(error);
  }
}

//==========================>Delete Chat By Chat roomId<================================
export async function deleteChatByRoomId(req, res, next) {
  try {
    let data = await Chats.destroy({
      where: {
        chatRoomId: req.params.roomId,
      },
    });

    if (data) {
      res.status(200).send({
        status: "success",
        message: res.__("Chat.deleted"),
        data: data,
      });
    } else {
      res.status(200).send({
        status: "error",
        message: res.__("serverError"),
        data: data,
      });
    }
  } catch (error) {
    console.log(error);
    next(error);
  }
}

//==========================>Delete Chat By Chat roomId<================================
export async function unreadChatCount(req, res, next) {
  try {
    // Check Login  UserType
    const findUserData = await Users.findOne({
      where: {
        id: req.user.id,
      },
      attributes: ["id", "userType"],
    });

    if (
      findUserData?.userType === "Admin" ||
      findUserData?.userType === "Staff" ||
      findUserData?.userType === "User"
    ) {
      const unreadChatCount = await Chats.count({
        where: {
          seen: false,
          author: {
            [Op.ne]: req.user.id,
          },
        },
      });
      return res.status(200).send({
        status: "success",
        data: unreadChatCount,
      });
    } else {
      const findRoom = await ChatRooms.findOne({
        where: {
          customerId: userID,
        },
      });

      if (findRoom) {
        const unreadChatCount = await Chats.count({
          where: {
            chatRoomId: findRoom.id,
            seen: false,
            author: {
              [Op.ne]: req.user.id,
            },
          },
        });

        return res.status(200).send({
          status: "success",
          data: unreadChatCount,
        });
      }
    }
  } catch (error) {
    console.log(error);
    next(error);
  }
}

export async function uploadFile(req, res, next) {
  try {
    let obj = {
      fileType: req.body.fileType,
    };

    if (req.file) {
      obj.file = global.config.chatImagePath + "/" + req.file.filename;
    }
    return res.status(200).send({
      status: "success",
      message: "File uploaded successfully",
      data: obj,
    });
  } catch (error) {
    console.log(error);
    next(error);
  }
}
