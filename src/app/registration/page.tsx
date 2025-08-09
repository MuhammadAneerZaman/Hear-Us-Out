// app/registration/page.tsx

"use client"; // Use client components in Next.js

import { useRouter } from 'next/navigation';

const RegistrationLayout = () => {
  const router = useRouter();

  const handleSelection = (type: string) => {
    if (type === 'user') {
      router.push('/registration/user');
    } else {
      router.push('/registration/company');
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100">
      <div className="bg-white shadow-md rounded-lg p-8 w-96">
        <h1 className="text-2xl font-semibold text-center mb-6">Register as</h1>
        <button
          onClick={() => handleSelection('user')}
          className="bg-blue-500 text-white rounded-lg py-2 mb-4 w-full hover:bg-blue-600 transition duration-300"
        >
          User
        </button>
        <button
          onClick={() => handleSelection('company')}
          className="bg-green-500 text-white rounded-lg py-2 w-full hover:bg-green-600 transition duration-300"
        >
          Company
        </button>
      </div>
    </div>
  );
};

export default RegistrationLayout;