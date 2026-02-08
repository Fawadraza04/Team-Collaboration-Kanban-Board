import React, { useState } from "react";
import { inviteMemberByEmail } from "../services/workspaceService";

const InviteMembers = ({ workspace, onClose, onInvited }) => {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleInvite = async (e) => {
    e.preventDefault();
    if (!email.trim()) {
      setError("Email is required");
      return;
    }
    setLoading(true);
    setError("");
    setSuccess("");
    try {
      const invitedUser = await inviteMemberByEmail(workspace.id, email.trim());
      setSuccess(`${invitedUser.email} has been added!`);
      setEmail("");
      setTimeout(() => onInvited(), 1500);
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-[450px] mx-4 p-6 sm:p-8">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">
          Invite Members
        </h2>
        <p className="text-sm text-gray-500 mb-6">
          to{" "}
          <span className="font-semibold text-gray-700">{workspace.name}</span>
        </p>

        {/* Current Members */}
        <div className="mb-6">
          <h3 className="text-sm font-medium text-gray-600 mb-3">
            Members ({workspace.members?.length || 0})
          </h3>
          <div className="space-y-2 max-h-32 overflow-y-auto">
            {workspace.members?.map((m, i) => (
              <div
                key={i}
                className="flex items-center justify-between px-3 py-2 bg-gray-50 rounded-lg"
              >
                <span className="text-sm text-gray-700">{m.email}</span>
                <span
                  className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                    m.role === "owner"
                      ? "bg-cyan-100 text-cyan-700"
                      : "bg-gray-200 text-gray-600"
                  }`}
                >
                  {m.role}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Invite Form */}
        <form onSubmit={handleInvite} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-2">
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="member@example.com"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-transparent transition-all"
            />
          </div>
          {error && <p className="text-red-500 text-sm">{error}</p>}
          {success && <p className="text-green-500 text-sm">{success}</p>}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 border border-gray-300 rounded-lg text-gray-600 font-medium hover:bg-gray-50 transition-colors cursor-pointer"
            >
              Close
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-3 bg-gradient-to-r from-cyan-500 to-blue-400 text-white font-medium rounded-lg shadow-md hover:shadow-lg transition-all cursor-pointer disabled:opacity-50"
            >
              {loading ? "Inviting..." : "Invite"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default InviteMembers;
