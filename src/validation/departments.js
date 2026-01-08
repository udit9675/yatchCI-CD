export const departmentsValidation = {
  departmentName: {
    exists: {
      errorMessage: "Department is required.",
    },
    isLength: {
      errorMessage: "department is required.",
      options: { min: 1 },
    },
  }
}
