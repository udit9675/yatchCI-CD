/// Generate ID

function getNextNumber(string) {
  let number = parseInt(string, 10) + 1
  // Convert the number back to a string and pad with leading zeros
  return number.toString().padStart(string.length, "0")
}

export async function generateID(modelName, prefix) {
  // Find Last Data =

  const findLastData = await modelName.findAll({
    limit: 1,
    order: [["createdAt", "DESC"]],
    paranoid: false,
  });
  if (findLastData && findLastData?.length > 0) {
    let getNumber = getNextNumber(findLastData[0].userId.slice(2));
    let data = prefix + getNumber
    return data;
  }
}
export function generatePassword(prefix) {
  return (
    prefix +
    new Date().getFullYear().toString().substr(-2) +
    Math.floor(Math.random() * 90000)
  );
}

export default function generateRendomID(prefix) {
  return (
    prefix +
    new Date().getFullYear().toString().substr(-2) +
    Math.floor(Math.random() * 90000)
  );
}