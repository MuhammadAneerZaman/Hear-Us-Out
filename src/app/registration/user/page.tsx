"use client";

import { signIn } from "next-auth/react";



const UserRegistrationPage = () => {


  const handleSubmit = async () => {
    
       await signIn("google", {
        callbackUrl: "/user", 
        redirect: false, 
      });

  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      <div className="bg-white shadow-md rounded-lg p-6 max-w-sm w-full">
        <h1 className="text-2xl font-semibold text-center mb-4">User Sign In</h1>
        <button
          onClick={handleSubmit}
          className="flex items-center justify-center w-full bg-white border border-gray-300 rounded-lg py-2 px-4 hover:bg-gray-100 transition duration-200"
        >
        
          <span className="text-gray-700">Sign in with Google</span>
        </button>
       
      </div>
    </div>
  );
};

export default UserRegistrationPage;