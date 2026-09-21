import React, { createContext, useState } from "react";

interface AuthContext {
  uid: string | null;
  setUid: (uid: string | null) => void;
}

export const AuthProvider = createContext<AuthContext>({
  uid: window.localStorage.getItem('userId'),
  setUid: (uid) => {},
});

// interface IAuth {
//   user: string;
//   authenticated: boolean;
// }

// interface IAuthContext {
//   auth: IAuth;
//   setAuth: (state: IAuth) => void;
// }

// export const Context = React.createContext<IAuthContext | null>(null);
// export const AuthContext = createContext<IAuthContext | null>(null);

// export const AuthProvider: React.FC = ({ children }: any) => {
//   // export const AuthContext: React.FC =  () => {
//   // const [authValues, setAuthValues] = React.useState({
//   //   authenticated: false,
//   //   user: "",
//   // });

//   const [auth, setAuth] = useState({ user: "", authenticated: false });


//   // const login = ({ user, password }: { user: string; password: string }) => {
//   //   return new Promise((resolve) => {
//   //     if (user === "Delvin" && password === "") {
//   //       setAuthValues({
//   //         authenticated: true,
//   //         user: "Delvin",
//   //       });
//   //       resolve(true);
//   //     } else {
//   //       resolve(false);
//   //     }
//   //   });
//   // };

//   // const logout = () => {
//   //   setAuthValues({
//   //     authenticated: false,
//   //     user: "",
//   //   });
//   //   return Promise.resolve(true);
//   // };

//   let state = {
//     auth,
//     setAuth
//   };

//   return <AuthContext.Provider value={{ auth, setAuth }}>{children}</AuthContext.Provider>;
//   // return <Context.Provider value={state}></Context.Provider>
// };
