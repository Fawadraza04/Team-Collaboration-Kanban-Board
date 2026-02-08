import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { getWorkspaceById } from "../services/workspaceService";

/**
 * Hook to determine the current user's role in a workspace.
 * Returns: { role, isOwner, isMember, loading }
 *   role: "owner" | "member" | null
 *   isOwner: boolean
 *   isMember: boolean (true for both owner and member)
 */
const useWorkspaceRole = (teamId) => {
  const { user } = useAuth();
  const [role, setRole] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!teamId || !user) {
      setRole(null);
      setLoading(false);
      return;
    }

    const fetchRole = async () => {
      try {
        const workspace = await getWorkspaceById(teamId);
        const member = workspace.members?.find((m) => m.uid === user.uid);
        setRole(member?.role || null);
      } catch (err) {
        console.error("Error fetching role:", err);
        setRole(null);
      }
      setLoading(false);
    };

    fetchRole();
  }, [teamId, user]);

  return {
    role,
    isOwner: role === "owner",
    isMember: role === "owner" || role === "member",
    loading,
  };
};

export default useWorkspaceRole;
