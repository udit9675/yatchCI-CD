const { sequelize, Locations } = require("../models");
import { Op } from "sequelize";



//=====================>Location Create Api<========================
export async function createLocation(req, res, next) {
  try {
    if (req.file) {
      req.body.locationImage =
        global.config.locationImagePath + req.file.filename;
    }
    req.body.createdBy = req.user.id;
    req.body.createdAt = new Date();
    let data = await Locations.create(req.body);

    res.status(200).send({
      status: "success",
      message: res.__("locations.create"),
      data: data,
    });
  } catch (error) {
    next(error);
  }
}

//=====================>Location Update Api<========================
export async function updateLocations(req, res, next) {
  try {
    if (req.file) {
      req.body.locationImage =
        global.config.locationImagePath + req.file.filename;
    }
    req.body.updatedAt = new Date();
    req.body.updatedBy = req.user.id;
    let data = await Locations.update(req.body, {
      where: { id: req.params.id },
    });

    res.status(200).send({
      status: "success",
      message: res.__("locations.update"),
      data: data,
    });
  } catch (error) {
    next(error);
  }
}

//=====================>Location Status Update Api<========================
export async function updateLocationByStatus(req, res, next) {
  try {
    req.body.updatedBy = req.user.id;
    req.body.updatedAt = new Date();
    let data = await Locations.update(
      { status: req.body.status },
      { where: { id: req.params.id } }
    );

    if (data[0] == 0) {
      return res.status(404).send({
        status: "error",
        message: res.__("serverError"),
        data: data,
      });
    }

    if (data[0] == 1 && req.body.status === "Active") {
      return res.status(200).send({
        status: "success",
        message: res.__("locations.active"),
        data: data,
      });
    }
    if (data[0] == 1 && req.body.status === "Inactive") {
      return res.status(200).send({
        status: "success",
        message: res.__("locations.inActive"),
        data: data,
      });
    }
    res.status(200).send({
      status: "success",
      message: res.__("locations.update"),
      data: data,
    });
  } catch (error) {
    next(error);
  }
}

// Haversine formula to calculate distance between two points
function getDistanceFromLatLonInKm(lat1, lon1, lat2, lon2) {
  var R = 6371; // Radius of the earth in km
  var dLat = deg2rad(Number(lat2) - Number(lat1)); // deg2rad below
  var dLon = deg2rad(Number(lon2) - Number(lon1));
  var a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(deg2rad(lat1)) *
    Math.cos(deg2rad(lat2)) *
    Math.sin(dLon / 2) *
    Math.sin(dLon / 2);
  var c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  var d = R * c; // Distance in km
  return d;
}

function deg2rad(deg) {
  return deg * (Math.PI / 180);
}

//=====================>Get Location Listing Api<========================
export async function getLocations(req, res, next) {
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

    // Get only Active and Inactive record
    query["where"] = {
      status: {
        [Op.or]: ["Active", "Inactive"],
      },
    };

    if (req.query?.search) {
      query["where"][Op.or] = [
        { country: { [Op.like]: "%" + req.query?.search + "%" } },
        { state: { [Op.like]: "%" + req.query?.search + "%" } },
        { city: { [Op.like]: "%" + req.query?.search + "%" } },
        { zipCode: { [Op.like]: "%" + req.query?.search + "%" } },
        { locationName: { [Op.like]: "%" + req.query?.search + "%" } },
        { status: { [Op.like]: "%" + req.query?.search + "%" } },
      ];
    }

    if (req.query?.city) {
      query["where"]["city"] = req.query.city;
    }

    // If some query filter
    if (req.query?.where) {
      query["where"] = { ...query["where"], ...req.query.where };
    }

    // Select attributes
    query["attributes"] = [
      "id",
      "locationName",
      "addressType",
      "addressLine1",
      "addressLine2",
      "country",
      "state",
      "city",
      "zipCode",
      "googlePlaceId",
      "lat",
      "lng",
      "contactNumber",
      "email",
      "locationImage",
      "createdAt",
      "status",
    ];
    let data = await Locations.findAndCountAll(query);
    let array = [];
    const lat1 = req.query?.latitude;
    const lng1 = req.query?.longitude;
    const radius = req.query?.radius;

    for (let index = 0; index < data.rows.length; index++) {
      const newData = await getDistanceFromLatLonInKm(
        lat1,
        lng1,
        data.rows[index].lat,
        data.rows[index].lng
      );
      const obj = {
        id: data.rows[index].id,
        locationName: data.rows[index].locationName,
        addressType: data.rows[index].addressType,
        addressLine1: data.rows[index].addressLine1,
        addressLine2: data.rows[index].addressLine2,
        country: data.rows[index].country,
        state: data.rows[index].state,
        city: data.rows[index].city,
        zipCode: data.rows[index].zipCode,
        googlePlaceId: data.rows[index].googlePlaceId,
        lat: data.rows[index].lat,
        lng: data.rows[index].lng,
        contactNumber: data.rows[index].contactNumber,
        email: data.rows[index].email,
        createdAt: data.rows[index].createdAt,
        status: data.rows[index].status,
      };
      if (req.query?.latitude && req.query?.longitude && req.query?.radius) {
        if (radius >= newData) {
          array.push({
            distance: newData,
            ...obj,
          });
        }
      }

      if (req.query?.latitude && req.query?.longitude && !req.query?.radius) {
        array.push({
          distance: newData,
          ...obj,
        });
      }

      if (!req.query?.latitude && !req.query?.longitude) {
        array.push({
          ...obj,
        });
      }
    }

    res.status(200).send({
      status: "success",
      message: "",
      total: array.length,
      data: array,
    });
  } catch (error) {
    console.log(error);
    next(error);
  }
}

//=====================>Get Location By Id Api<========================
export async function getLocationById(req, res, next) {
  let query = {};

  try {
    query["where"] = { id: req.params.id, status: "Active" };
    
    query["attributes"] = [
      "id",
      "locationName",
      "addressType",
      "addressLine1",
      "addressLine2",
      "country",
      "state",
      "city",
      "zipCode",
      "googlePlaceId",
      "lat",
      "lng",
      "contactNumber",
      "email",
      "locationImage",
      "createdAt",
      "status",
    ];

    let data = await Locations.findOne(query);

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

//=====================>Location Delete Api<========================
export async function deleteLocation(req, res, next) {
  try {
    let data = await Locations.destroy({
      where: {
        id: req.params.id,
      },
    });

    if (data) {
      res.status(200).send({
        status: "success",
        message: res.__("locations.delete"),
        data: data,
      });
    } else {
      res.status(404).send({
        status: "error",
        message: res.__("serverError"),
        data: data,
      });
    }
  } catch (error) {
    next(error);
  }
}

