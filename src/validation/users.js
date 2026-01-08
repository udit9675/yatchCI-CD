import { Users } from "../models";
import PasswordHashing from "../utlis/password-hashing";

export const userValidation = {
  firstName: {
    exists: {
      errorMessage: "First Name is required.",
    },
    isLength: {
      errorMessage: "First Name is required.",
      options: { min: 1 },
    },
  },
  lastName: {
    exists: {
      errorMessage: "Last Name is required.",
    },
    isLength: {
      errorMessage: "Last Name is required.",
      options: { min: 1 },
    },
  },
  emailAddress: {
    exists: {
      errorMessage: "Email is required.",
    },
    isEmail: {
      bail: true,
      errorMessage: "Email is not a valid email.",
    },
    custom: {
      options: (value, { req, location, path }) => {
        return Users.findOne({
          where: {
            emailAddress: value,
            status: "Active",
          },
        }).then((user) => {
          if (user) {
            return Promise.reject("E-mail already in use");
          }
        });
      },
    },
  },
  userPassword: {
    exists: {
      errorMessage: "Password is required.",
    },
    isLength: {
      errorMessage: "Password should be at least 7 chars long",
      options: { min: 7 },
    },
  },

  phoneNumber: {
    exists: {
      errorMessage: "Phone Number is required.",
    },
    isInt: {
      errorMessage: "Phone Number is not a valid Phone Number",
    },
  },
  // status: {
  //   matches: {
  //     options: [/\b(?:Active|Inactive|Deleted)\b/],
  //     errorMessage: "Invalid Status"
  //   }
  // }
};
export const yachtOwnerValidation = {
  emailAddress: {
    exists: {
      errorMessage: "Email is required.",
    },
    isEmail: {
      bail: true,
      errorMessage: "Email is not a valid email.",
    },
    custom: {
      options: (value, { req, location, path }) => {
        return Users.findOne({
          where: {
            emailAddress: value,
            status: "Active",
          },
        }).then((user) => {
          if (user) {
            return Promise.reject("E-mail already in use");
          }
        });
      },
    },
  },
  userPassword: {
    exists: {
      errorMessage: "Password is required.",
    },
    isLength: {
      errorMessage: "Password should be at least 7 chars long",
      options: { min: 7 },
    },
  },

};

export const userEditValidation = {
  firstName: {
    exists: {
      errorMessage: "First Name is required.",
    },
    isLength: {
      errorMessage: "First Name is required.",
      options: { min: 1 },
    },
  },
  lastName: {
    exists: {
      errorMessage: "Last Name is required.",
    },
    isLength: {
      errorMessage: "Last Name is required.",
      options: { min: 1 },
    },
  },
  phoneNumber: {
    exists: {
      errorMessage: "Phone Number is required.",
    },
    isInt: {
      errorMessage: "Phone Number is not a valid Phone Number",
    },
  },
  // status: {
  //   matches: {
  //     options: [/\b(?:Active|Inactive|Deleted)\b/],
  //     errorMessage: "Invalid Status"
  //   }
  // }
};

export const userLoginValidation = {
  email: {
    exists: {
      errorMessage: "Email is required.",
    },
    isEmail: {
      bail: true,
      errorMessage: "Email is not a valid email.",
    },
  },
  password: {
    exists: {
      errorMessage: "Password is required.",
    },
    // isLength: {
    //   errorMessage: "Password should be at least 7 chars long",
    //   options: { min: 7 },
    // },
  },
};

export const changeStatusValidation = {
  status: {
    isLength: {
      errorMessage: "Status is required.",
      options: { min: 1 },
    },
  },
};

export const otpValidation = {
  email: {
    isEmail: {
      bail: true,
      errorMessage: "Email is not a valid email.",
    },
    custom: {
      options: (value, { req, location, path }) => {
        return Users.findOne({
          where: {
            emailAddress: value,
            status: "Active",
          },
        }).then((user) => {
          if (!user) {
            return Promise.reject("E-mail is not registerd");
          }
        });
      },
    },
  },
};

export const verifyOtpValidation = {
  email: {
    isEmail: {
      bail: true,
      errorMessage: "Email is not a valid email.",
    },
  },
  otp: {
    isInt: {
      errorMessage: "OTP is not Valid",
    },
  },
};

export const changePassword = {
  currentPassword: {
    custom: {
      options: (value, { req, location, path }) => {
        if (!value) return Promise.reject("Current Password is required");
        return Users.findOne({
          where: {
            id: req.user.id,
          },
        }).then(async (user) => {
          const checked = await PasswordHashing.comparePassword(
            value,
            user.userPassword
          );
          console.log("checked", checked);
          if (!checked) {
            return Promise.reject("Current Password is Incorrect");
          }
        });
      },
    },
  },
  newPassword: {
    isLength: {
      errorMessage: "Password should be at least 7 chars long",
      options: { min: 7 },
    },
  },
};

export const forgetPassword = {
  otp: {
    isInt: {
      errorMessage: "OTP is not Valid",
    },
  },
  newPassword: {
    isLength: {
      errorMessage: "Password should be at least 7 chars long",
      options: { min: 7 },
    },
  },
};
