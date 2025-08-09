"use client"
import { useState } from 'react';
import { useRouter } from 'next/navigation';

const VerifyCode = () => {
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const response = await fetch('/api/verify', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, code }),
      });

      const result = await response.json();

      if (response.ok) {
        alert(result.message); // Handle success
        router.push('/login'); 
      } else {
        alert(result.message); // Handle error
      }
    } catch (error) {
      console.error("Error verifying code:", error);
      alert("An error occurred while verifying the code.");
    }
  };

  return (
    <div className="max-w-xl mx-auto p-6 bg-white rounded-xl shadow-md border border-cyan-200">
      <h2 className="text-2xl font-bold mb-4 text-cyan-900">Verify Your Account</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-cyan-700" htmlFor="email">
            Email
          </label>
          <input
            type="email"
            name="email"
            id="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1 block w-full border border-cyan-300 rounded-md shadow-sm p-2 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition-colors"
            placeholder="Enter your email"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-cyan-700" htmlFor="code">
            Verification Code
          </label>
          <input
            type="text"
            name="code"
            id="code"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="mt-1 block w-full border border-cyan-300 rounded-md shadow-sm p-2 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition-colors"
            placeholder="Enter verification code"
            required
          />
        </div>
        <button
          type="submit"
          className="w-full py-2 px-4 bg-cyan-600 text-white rounded-md hover:bg-cyan-700 transition-colors"
        >
          Verify Code
        </button>
      </form>
    </div>
  );
};

export default VerifyCode;