"use client";

import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import Image from "next/image";

const ProfilePage = () => {
  const { data: session, status } = useSession();
  const router = useRouter();

  // Redirect if not authenticated
  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/"); // Redirect to home or sign-in page
    }
  }, [status, router]);

  // Show loading state while session is being fetched
  if (status === "loading" || !session) {
    return <p>Loading...</p>;
  }

  const user = session.user;

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      <div className="bg-white shadow-md rounded-lg p-6 max-w-sm w-full text-center">
        <h1 className="text-2xl font-semibold mb-4">Profile</h1>
        {user?.image && (
          <div className="flex justify-center mb-4">
            <Image
              src={user.image}
              alt="Profile Picture"
              width={100}
              height={100}
              className="rounded-full"
            />
          </div>
        )}
        <p className="text-gray-700">
          <strong>Name:</strong> {user?.name}
        </p>
        <p className="text-gray-700">
          <strong>Email:</strong> {user?.email}
        </p>
        <button
          onClick={() => signOut({ callbackUrl: "/" })}
          className="mt-4 bg-red-500 text-white py-2 px-4 rounded-lg hover:bg-red-600 transition duration-200"
        >
          Sign Out
        </button>
      </div>
    </div>
  );
};

export default ProfilePage;