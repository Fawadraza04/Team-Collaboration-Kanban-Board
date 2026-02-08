import React from "react";
import { useNavigate } from "react-router-dom";

const WorkspaceCard = ({
  workspace,
  isActive,
  onSwitch,
  onInvite,
  currentUser,
}) => {
  const isOwner = workspace.ownerID === currentUser?.uid;
  const memberCount = workspace.members?.length || 0;
  const navigate = useNavigate();

  return (
    <div
      className={`bg-white rounded-xl border-2 p-5 transition-all duration-300 hover:shadow-md ${
        isActive
          ? "border-cyan-400 shadow-md"
          : "border-gray-200 hover:border-gray-300"
      }`}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-800">
            {workspace.name}
          </h3>
          <p className="text-xs text-gray-400 mt-1">
            {isOwner ? "You own this" : `Owned by ${workspace.ownerEmail}`}
          </p>
        </div>
        {isActive && (
          <span className="px-2.5 py-1 bg-cyan-100 text-cyan-700 text-xs font-semibold rounded-full">
            Active
          </span>
        )}
      </div>

      {/* Members */}
      <div className="mb-4">
        <div className="flex items-center gap-1.5 mb-2">
          <svg
            className="w-4 h-4 text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"
            />
          </svg>
          <span className="text-sm text-gray-500">
            {memberCount} member{memberCount !== 1 ? "s" : ""}
          </span>
        </div>
        <div className="flex flex-wrap gap-1">
          {workspace.members?.slice(0, 3).map((m, i) => (
            <span
              key={i}
              className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full"
            >
              {m.email.split("@")[0]}
            </span>
          ))}
          {memberCount > 3 && (
            <span className="text-xs bg-gray-100 text-gray-500 px-2 py-1 rounded-full">
              +{memberCount - 3} more
            </span>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-2">
        <button
          onClick={() => navigate(`/board/${workspace.id}`)}
          className="flex-1 py-2 text-sm font-medium text-white bg-gradient-to-r from-cyan-500 to-blue-400 rounded-lg shadow-sm hover:shadow-md transition-all cursor-pointer"
        >
          Open Board
        </button>
        {!isActive && (
          <button
            onClick={onSwitch}
            className="py-2 px-3 text-sm font-medium text-cyan-600 border border-cyan-300 rounded-lg hover:bg-cyan-50 transition-colors cursor-pointer"
          >
            Switch
          </button>
        )}
        {isOwner && (
          <button
            onClick={onInvite}
            className="py-2 px-3 text-sm font-medium text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer"
          >
            Invite
          </button>
        )}
      </div>
    </div>
  );
};

export default WorkspaceCard;
