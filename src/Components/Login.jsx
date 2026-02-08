import React, { useState } from "react";
import { auth } from "../firebase";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  updateProfile,
} from "firebase/auth";

const Login = () => {
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [resetSent, setResetSent] = useState(false);

  const handleForgotPassword = async () => {
    if (!email.trim()) {
      setError("Enter your email first");
      return;
    }
    setLoading(true);
    setError("");
    try {
      await sendPasswordResetEmail(auth, email.trim());
      setResetSent(true);
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!isLoginMode && password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setLoading(true);
    try {
      if (isLoginMode) {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        const userCred = await createUserWithEmailAndPassword(
          auth,
          email,
          password,
        );
        if (name.trim()) {
          await updateProfile(userCred.user, { displayName: name.trim() });
        }
      }
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  };

  return (
    <div className="w-full max-w-[430px] mx-4 bg-white p-6 sm:p-8 rounded-2xl shadow-lg">
      <div className="flex justify-center mb-4">
        <h2 className="text-3xl font-bold">
          {isLoginMode ? "Login" : "Sign Up"}
        </h2>
      </div>
      <div className="flex justify-center mb-8">
        <div className="flex bg-gray-100 rounded-full p-1 w-64">
          <button
            type="button"
            className={`flex-1 py-2 rounded-full text-sm font-semibold transition-all duration-300 cursor-pointer ${isLoginMode ? "bg-gradient-to-r from-cyan-500 to-blue-400 text-white shadow-md" : "text-gray-500"}`}
            onClick={() => setIsLoginMode(true)}
          >
            Login
          </button>
          <button
            type="button"
            className={`flex-1 py-2 rounded-full text-sm font-semibold transition-all duration-300 cursor-pointer ${!isLoginMode ? "bg-gradient-to-r from-cyan-500 to-blue-400 text-white shadow-md" : "text-gray-500"}`}
            onClick={() => setIsLoginMode(false)}
          >
            Sign Up
          </button>
        </div>
      </div>
      <div>
        <form className="space-y-6" onSubmit={handleSubmit}>
          {!isLoginMode && (
            <input
              className="w-full border-b border-gray-300 py-3 px-1 text-gray-700 placeholder-gray-400 focus:outline-none focus:border-cyan-500 transition-colors"
              type="text"
              placeholder="Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          )}
          <input
            className="w-full border-b border-gray-300 py-3 px-1 text-gray-700 placeholder-gray-400 focus:outline-none focus:border-cyan-500 transition-colors"
            type="email"
            placeholder="Email Address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <input
            className="w-full border-b border-gray-300 py-3 px-1 text-gray-700 placeholder-gray-400 focus:outline-none focus:border-cyan-500 transition-colors"
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          {!isLoginMode && (
            <input
              className="w-full border-b border-gray-300 py-3 px-1 text-gray-700 placeholder-gray-400 focus:outline-none focus:border-cyan-500 transition-colors"
              type="password"
              placeholder="Confirm Password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
          )}
          {isLoginMode && (
            <div className="text-right">
              <p
                onClick={handleForgotPassword}
                className="text-cyan-500 text-sm font-medium cursor-pointer hover:underline"
              >
                {resetSent ? "✓ Reset email sent!" : "Forget Password"}
              </p>
            </div>
          )}
          {error && <p className="text-red-500 text-sm text-center">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-full bg-gradient-to-r from-cyan-500 to-blue-300 text-white font-semibold text-lg shadow-md hover:shadow-lg hover:scale-[1.02] transition-all duration-300 cursor-pointer disabled:opacity-50"
          >
            {loading ? "Please wait..." : isLoginMode ? "Login" : "Sign Up"}
          </button>
          <p className="text-center text-sm text-gray-500">
            {isLoginMode
              ? "Don't have an account? "
              : "Already have an account "}
            <a
              className="text-cyan-500 font-semibold hover:underline"
              href="#"
              onClick={(e) => {
                e.preventDefault();
                setIsLoginMode(!isLoginMode);
                setError("");
              }}
            >
              {isLoginMode ? "Sign Up" : "Login"}
            </a>
          </p>
        </form>
      </div>
    </div>
  );
};
export default Login;
