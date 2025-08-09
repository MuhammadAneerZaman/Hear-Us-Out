const generateVerificationCode = (): string => {
    // Generate a random 6-digit number
    const code = Math.floor(100000 + Math.random() * 900000); // 6-digit number between 100000 and 999999
    return code.toString(); // Convert to string for storage
  };
  
  export {generateVerificationCode};