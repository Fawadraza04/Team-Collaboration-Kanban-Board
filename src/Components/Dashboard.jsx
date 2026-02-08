import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { auth } from "../firebase";
import { signOut } from "firebase/auth";
import { getUserWorkspaces } from "../services/workspaceService";
import WorkspaceCard from "./WorkspaceCard";
import CreateWorkspace from "./CreateWorkspace";
import InviteMembers from "./InviteMembers";

const Dashboard = () => {
  const { user } = useAuth();
  const [workspaces, setWorkspaces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [inviteWorkspace, setInviteWorkspace] = useState(null);
  const [activeWorkspace, setActiveWorkspace] = useState(null);

  const fetchWorkspaces = async () => {
    setLoading(true);
    try {
      const data = await getUserWorkspaces(user.uid);
      setWorkspaces(data);
      if (data.length > 0 && !activeWorkspace) {
        setActiveWorkspace(data[0].id);
      }
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  useEffect(() => {
    if (user) fetchWorkspaces();
  }, [user]);

  const handleLogout = async () => {
    await signOut(auth);
  };

  const handleCreated = () => {
    setShowCreate(false);
    fetchWorkspaces();
  };

  const handleInvited = () => {
    setInviteWorkspace(null);
    fetchWorkspaces();
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <h1 className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-cyan-500 to-blue-500 bg-clip-text text-transparent">
            Kanban Board
          </h1>
          <div className="flex items-center gap-2 sm:gap-4">
            <span className="text-xs sm:text-sm text-gray-500 hidden sm:inline">
              {user?.email}
            </span>
            <button
              onClick={handleLogout}
              className="px-3 sm:px-4 py-2 text-sm font-medium text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors cursor-pointer"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {/* Active Workspace Indicator */}
        {activeWorkspace && workspaces.length > 0 && (
          <div className="mb-6 p-4 bg-gradient-to-r from-cyan-50 to-blue-50 rounded-xl border border-cyan-200">
            <p className="text-sm text-gray-500">Active Workspace</p>
            <p className="text-lg font-semibold text-gray-800">
              {workspaces.find((w) => w.id === activeWorkspace)?.name || "—"}
            </p>
          </div>
        )}

        {/* Section Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-6">
          <h2 className="text-lg sm:text-xl font-semibold text-gray-800">
            Your Workspaces
          </h2>
          <button
            onClick={() => setShowCreate(true)}
            className="px-5 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-400 text-white font-medium rounded-lg shadow-md hover:shadow-lg hover:scale-[1.02] transition-all duration-300 cursor-pointer"
          >
            + Create Workspace
          </button>
        </div>

        {/* Workspaces Grid */}
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-8 h-8 border-4 border-cyan-400 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : workspaces.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">📋</div>
            <h3 className="text-xl font-semibold text-gray-700 mb-2">
              No workspaces yet
            </h3>
            <p className="text-gray-500 mb-6">
              Create your first workspace to get started
            </p>
            <button
              onClick={() => setShowCreate(true)}
              className="px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-400 text-white font-medium rounded-lg shadow-md hover:shadow-lg transition-all cursor-pointer"
            >
              + Create Workspace
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {workspaces.map((ws) => (
              <WorkspaceCard
                key={ws.id}
                workspace={ws}
                isActive={ws.id === activeWorkspace}
                onSwitch={() => setActiveWorkspace(ws.id)}
                onInvite={() => setInviteWorkspace(ws)}
                currentUser={user}
              />
            ))}
          </div>
        )}
      </main>

      {/* Create Workspace Modal */}
      {showCreate && (
        <CreateWorkspace
          onClose={() => setShowCreate(false)}
          onCreated={handleCreated}
          user={user}
        />
      )}

      {/* Invite Members Modal */}
      {inviteWorkspace && (
        <InviteMembers
          workspace={inviteWorkspace}
          onClose={() => setInviteWorkspace(null)}
          onInvited={handleInvited}
        />
      )}
    </div>
  );
};

export default Dashboard;
