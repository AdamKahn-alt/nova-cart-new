// const currentUser = JSON.parse(localStorage.getItem("currentUser"));

// if (!currentUser && window.location.pathname !== "/") {
//   window.location.href = "/";
// }

const user = {
  firstname: "John",
  lastname: "Doe",
  age: 19,
  profile: {
    pic: "user123456.jpg",
    country: "NG",
  },
};

export function getUserEmail() {
  return currentUser.email;
}

export default currentUser;

//Default Export and Named Export

//named export can be as many as needed
//only one default export
//a file can have both a named export and a default export
