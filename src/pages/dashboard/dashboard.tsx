// import { useSelector } from "react-redux";
// import { User } from "@/interfaces/user.interface";
// import DirectorView from "./directorView";

// const Dashboard = () => {
//   const user = useSelector((state: { user: { user: User } }) => state.user.user);

//   return (
//     <div className="ml-64 flex flex-col bg-white p-8 w-full">
//       <div className="text-left">
//         <h1 className="text-4xl font-bold text-gray-900">
//           Hi <span className="text-black">{user?.fullName}</span> 👋🏻,
//         </h1>
//         <p className="text-lg text-gray-600">
//           {user?.role.charAt(0).toUpperCase() + user?.role.slice(1)} at {user?.companyName}
//         </p>
//       </div>

//       <DirectorView />
     
//     </div>
//   );
// };

// export default Dashboard;
