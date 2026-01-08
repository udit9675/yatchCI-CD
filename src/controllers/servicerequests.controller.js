const {
  sequelize,
  Users,
  ServiceRequests,
  Services,
  AssignUsers,
  Notifications,
  Histories,
} = require("../models");
import { Op } from "sequelize";
import moment from 'moment';
import {
  sendPushNotificationUnAssignStaff,
  sendPushNotificationSingleAssignStaff,
  sendPushNotificationCreateServiceRequest,
} from "../utlis/notification";

// >>>>>>>>>>>>>>>>>>>>>>>>>>CRUD OF SERVICE REQUEST<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<

//=========================>Create Service Request Api<===============================
export async function createServiceRequest(req, res, next) {
  try {
    const body = req.body;
    req.body.createdBy = req.user.id;
    req.body.createdAt = new Date();
    let data = await ServiceRequests.create(body);
    if (data) {
      const adminId = await Users.findOne({
        where: { userType: "Admin" },
        attributes: ["id"],
      });
      let notifiactionObj = {
        userId: adminId?.id,
        subTitle: "New service-request created",
        title: `Service Request Date: (${req?.body?.serviceDate}) and Time is (${req?.body?.serviceTime})`,
        path: `services-request/${data?.id}`,
        serviceRequestId: data?.id,
        createdBy: req?.user?.id,
      };
      await sendPushNotificationCreateServiceRequest(notifiactionObj);
      await Notifications.create(notifiactionObj);
    }
    res.status(200).send({
      status: "success",
      message: res.__("serviceRequests.create"),
      data: data,
    });
  } catch (error) {
    next(error);
  }
}

//==========================>Update Service Request Api<=============================
export async function updateServiceRequest(req, res, next) {
  try {
    req.body.updatedBy = req.user.id;
    req.body.updatedAt = new Date();
    let data = await ServiceRequests.update(req.body, {
      where: { id: req.params.id },
    });

    res.status(200).send({
      status: "success",
      message: res.__("serviceRequests.update"),
      data: data,
    });
  } catch (error) {
    next(error);
  }
}

//======================>Update Service Request Status Api<===========================
export async function updateServiceRequestStatus(req, res, next) {
  try {
    let data = await ServiceRequests.update(
      { status: req.body.status },
      { where: { id: req.params.id } }
    );
    if (data[0] == 0) {
      return res.status(400).send({
        status: "error",
        message: res.__("serverError"),
      });
    }

    if (data[0] == 1 && req.body.status === "Active") {
      return res.status(200).send({
        status: "success",
        message: res.__("serviceRequests.active"),
        data: data,
      });
    }
    if (data[0] == 1 && req.body.status === "Inactive") {
      return res.status(200).send({
        status: "success",
        message: res.__("serviceRequests.inActive"),
        data: data,
      });
    }
    res.status(200).send({
      status: "success",
      message: res.__("serviceRequests.update"),
      data: data,
    });
  } catch (error) {
    next(error);
  }
}

//=========================>Get Service Request Listing Api<=============================
export async function getServiceRequests(req, res, next) {
  let query = {};

  try {
    let limit = req?.query?.limit ? Number(req.query.limit) : 10;
    if (req.query?.page) {
      query["limit"] = limit;
      query["offset"] = (Number(req.query.page) - 1) * limit;
    }

    let order = req.query?.order ? req.query?.order : "desc";
    if (req.query?.orderBy) {
      query["order"] = [[req.query?.orderBy, order]];
    } else {
      query["order"] = [["id", order]];
    }

    //// Get only Active and Inactive record
    query["where"] = {
      status: {
        [Op.or]: ["Active", "Inactive"],
      },
    };

    if (req.query?.search) {
      query["where"][Op.or] = [
        { serviceDate: { [Op.like]: "%" + req.query?.search + "%" } },
        { serviceTime: { [Op.like]: "%" + req.query?.search + "%" } },
        { note: { [Op.like]: "%" + req.query?.search + "%" } },
        { status: { [Op.like]: "%" + req.query?.search + "%" } },
      ];
    }

    // If some query filter
    if (req.query?.where) {
      query["where"] = { ...query["where"], ...req.query.where };
    }

    query["include"] = [
      {
        model: Users,
        as: "yachtOwnerDetail",
        attributes: ["id", "firstName", "lastName", "userAvatar"],
      },
      {
        model: Services,
        as: "serviceDetails",
        // attributes: ["id", "serviceName", "serviceImage"],
      },
      {
        model: AssignUsers,
        as: "assignStaffDetails",
        attributes: ["id", "userId", "serviceRequestId"],
        include: [
          {
            model: Users,
            as: "staffDetail",
            attributes: ["id", "firstName", "lastName", "userAvatar"],
          },
        ],
      },
      {
        model: Histories,
        as: "historiesDetails",
        include:[
          {
            model:Users,
            as:"createBy",
            attributes:[
              "id",
              "userId",
              "firstName",
              "lastName",
              "emailAddress",
              "userType",
              "userRole",
              "phoneNumber",
              "status",
              "userAvatar",
            ]
          }
        ]
      },
    ];

    //// Select attributes
    query["attributes"] = [
      "id",
      "yachtOwnerId",
      "serviceId",
      "serviceDate",
      "questionAnswer",
      "serviceTime",
      "note",
      "createdAt",
      "status",
    ];
    let data = await ServiceRequests.findAndCountAll(query);

    res.status(200).send({
      status: "success",
      message: "",
      total: data.count,
      data: data.rows,
    });
  } catch (error) {
    console.log(error);
    next(error);
  }
}

//==========================>Get Service Request By Id Api<============================
export async function getServiceRequestById(req, res, next) {
  let query = {};
  try {
    query["where"] = { id: req.params.id };
    query["include"] = [
      {
        model: Users,
        as: "yachtOwnerDetail",
        attributes: ["id", "firstName", "lastName", "userAvatar"],
      },
      {
        model: Services,
        as: "serviceDetails",
        // attributes: ["id", "serviceName", "serviceImage"],
      },
      {
        model: AssignUsers,
        as: "assignStaffDetails",
        attributes: ["id", "userId", "serviceRequestId"],
        include: [
          {
            model: Users,
            as: "staffDetail",
            attributes: [
              "id",
              "userId",
              "firstName",
              "lastName",
              "emailAddress",
              "userType",
              "userRole",
              "phoneNumber",
              "status",
              "userAvatar",
            ],
          },
        ],
      },
      {
        model: Histories,
        as: "historiesDetails",
        include:[
          {
            model:Users,
            as:"createBy",
            attributes:[
              "id",
              "userId",
              "firstName",
              "lastName",
              "emailAddress",
              "userType",
              "userRole",
              "phoneNumber",
              "status",
              "userAvatar",
            ]
          }
        ]
      }
    ];
    let data = await ServiceRequests.findOne(query);

    if (!data) {
      return res.status(404).send({
        status: "error",
        message: res.__("noData"),
        data: data,
      });
    }
    res.status(200).send({
      status: "success",
      message: "",
      data,
    });
  } catch (error) {
    next(error);
  }
}

//=========================>Delete Service Request Api<=============================
export async function deleteServiceRequest(req, res, next) {
  try {
    let data = await ServiceRequests.destroy({
      where: {
        id: req.params.id,
      },
    });

    if (data) {
      res.status(200).send({
        status: "success",
        message: res.__("serviceRequests.delete"),
        data: data,
      });
    } else {
      res.status(400).send({
        status: "error",
        message: res.__("serverError"),
        data: data,
      });
    }
  } catch (error) {
    next(error);
  }
}
//======================>Service Request Assign To staff Api<==========================
export async function assignToStaffServiceRequest(req, res, next) {
  try {
    if (!req?.body?.serviceRequestId || !req?.body?.staffId) {
      return res.status(404).send({
        status: "error",
        message: res.__("serviceRequests.assignRequired"),
      });
    }

    if (req?.body?.serviceRequestId && req?.body?.staffId) {
      for (let index = 0; index < req.body.serviceRequestId.length; index++) {
        for (let index2 = 0; index2 < req?.body?.staffId.length; index2++) {
          let assignUser = await AssignUsers.findOne({
            where: {
              serviceRequestId: req.body.serviceRequestId[index],
              userId: req.body.staffId[index2],
            },
          });
          if (assignUser) {
            const newData = {
              serviceRequestId: req?.body?.serviceRequestId[index],
              userId: req?.body?.staffId[index2],
            };
            let assignUpdateData = await AssignUsers.update(newData, {
              where: {
                serviceRequestId: req?.body?.serviceRequestId[index],
                userId: req?.staffId[index2],
              },
            });
          } else {
            var assignData = await AssignUsers.create({
              serviceRequestId: req?.body?.serviceRequestId[index],
              userId: req?.body?.staffId[index2],
              createdBy: req?.user?.id,
            });
            let findAssignStaff = await Users.findOne({
              where: { id: req.body.staffId[index2] },
            });
            let findserviceData = await ServiceRequests.findOne({
              where: { id: req.body.serviceRequestId[index] },
              include: [
                {
                  model: Services,
                  as: "serviceDetails",
                  attributes: ["id", "serviceName"],
                },
              ],
            });

            // send notification
            let notifiactionObj = {
              userId: req?.body?.staffId[index2],
              subTitle: "Service-request assigned successfully",
              title: `You have been assigned a service-request : (${findserviceData?.serviceDetails?.serviceName}) and service-request Date: (${moment(findserviceData?.serviceDatemoment).format('MM/DD/YYYY')}) and Time is (${findserviceData?.serviceTime})`,
              path: `services-request/${req?.body?.serviceRequestId[index]}`,
              serviceRequestId: req?.body?.serviceRequestId[index],
              createdBy: req?.user?.id,
            };
            console.log("notifiactionObj", notifiactionObj);
            await sendPushNotificationCreateServiceRequest(notifiactionObj);
            await Notifications.create(notifiactionObj);

            // create hestory
            const db = {
              serviceRequestId: req?.body?.serviceRequestId[index],
              comment: `Service Request assigned to ${findAssignStaff?.firstName} ${findAssignStaff?.lastName}`,
              serviceType: findserviceData?.serviceDetails?.serviceName,
              createdBy: req.user.id,
              createdAt: new Date(),
              status: "Active",
            };
            await Histories.create(db);
          }
        }
      }
      res.status(200).send({
        status: "success",
        message: res.__("serviceRequests.assign"),
      });
    }
  } catch (error) {
    next(error);
  }
}
export async function unAssignToStaffServiceRequest(req, res, next) {
  try {
    let assignData = await AssignUsers.findOne({
      where: { id: req?.params?.id },
    });
    let findserviceData = await ServiceRequests.findOne({
      where: { id: req.body.serviceRequestId },
      include: [
        {
          model: Services,
          as: "serviceDetails",
          attributes: ["id", "serviceName"],
        },
      ],
    });
    if (assignData) {
      let deleteData = await AssignUsers.destroy({
        where: { id: req?.params?.id },
      });
      let findAssignStaff = await Users.findOne({
        where: { id: assignData.userId },
      });
      if (deleteData) {
        // send notification
        let notifiactionObj = {
          userId: findAssignStaff?.id,
          subTitle: "Service-request un-assigned successfully",
          title: `You have been un-assigned a service-request : (${findserviceData?.serviceDetails?.serviceName})`,
          path: `services-request/${assignData?.serviceRequestId}`,
          serviceRequestId: assignData?.serviceRequestId,
          createdBy: req?.user?.id,
        };
        await sendPushNotificationCreateServiceRequest(notifiactionObj);
        await Notifications.create(notifiactionObj);

        // create unAssignstaff history
        const db = await Histories.create({
          serviceRequestId: assignData?.serviceRequestId,
          assignStatus: "Un-Assigned",
          comment: `Service request Un-assigned to ${findAssignStaff?.firstName} ${findAssignStaff?.lastName}`,
          serviceType: findserviceData?.serviceDetails?.serviceName,
          createdBy: req?.user?.id,
          createdAt: new Date(),
          status: "Active",
        });
        return res.status(200).send({
          status: "success",
          message: res.__("serviceRequests.unAssign"),
          data: db,
        });
      }
    } else {
      res.status(404).send({
        status: "success",
        message: res.__("noData"),
      });
    }
  } catch (error) {
    next(error);
  }
}