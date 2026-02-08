import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { DragDropContext } from "@hello-pangea/dnd";
import { useAuth } from "../context/AuthContext";
import useWorkspaceRole from "../hooks/useWorkspaceRole";
import { useToast } from "./Toast";
import {
  getOrCreateBoard,
  subscribeToColumns,
  addColumn,
  moveTask,
} from "../services/boardService";
import { getWorkspaceById } from "../services/workspaceService";
import Column from "./Column";
import AddColumnModal from "./AddColumnModal";

const KanbanBoard = () => {
  const { teamId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { isOwner, isMember, loading: roleLoading } = useWorkspaceRole(teamId);
  const toast = useToast();

  const [workspace, setWorkspace] = useState(null);
  const [board, setBoard] = useState(null);
  const [columns, setColumns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddColumn, setShowAddColumn] = useState(false);
  const [error, setError] = useState(null);

  // Load workspace & board
  useEffect(() => {
    const init = async () => {
      try {
        const ws = await getWorkspaceById(teamId);
        setWorkspace(ws);
        const b = await getOrCreateBoard(teamId);
        setBoard(b);
      } catch (err) {
        console.error("Error loading board:", err);
        setError("Failed to load board. Please try again.");
      }
      setLoading(false);
    };
    init();
  }, [teamId]);

  // Subscribe to columns in real-time
  useEffect(() => {
    if (!board) return;
    const unsubscribe = subscribeToColumns(teamId, board.id, (cols) => {
      setColumns(cols);
    });
    return () => unsubscribe();
  }, [teamId, board]);

  const handleAddColumn = async (name) => {
    if (!board) return;
    await addColumn(teamId, board.id, name, columns.length);
    setShowAddColumn(false);
  };

  const handleDragEnd = async (result) => {
    const { source, destination, draggableId } = result;
    if (!destination) return;
    if (
      source.droppableId === destination.droppableId &&
      source.index === destination.index
    )
      return;

    // Extract taskId from draggableId (format: "task-{columnId}-{taskId}")
    const parts = draggableId.split("-");
    const taskId = parts.slice(2).join("-"); // handle IDs with dashes
    const fromColumnId = source.droppableId;
    const toColumnId = destination.droppableId;

    if (fromColumnId !== toColumnId) {
      try {
        await moveTask(teamId, board.id, fromColumnId, toColumnId, taskId);
        toast.success("Task moved!");
      } catch (err) {
        console.error("Move failed:", err);
        toast.error("Failed to move task.");
      }
    }
  };

  if (loading || roleLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="w-10 h-10 border-4 border-cyan-400 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <p className="text-red-500 text-lg font-medium mb-4">{error}</p>
          <button
            onClick={() => navigate("/dashboard")}
            className="px-5 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-400 text-white font-medium rounded-lg shadow-md hover:shadow-lg transition-all cursor-pointer"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  if (!isMember) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <p className="text-red-500 text-lg font-medium mb-2">Access Denied</p>
          <p className="text-gray-500 mb-4">
            You are not a member of this workspace.
          </p>
          <button
            onClick={() => navigate("/dashboard")}
            className="px-5 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-400 text-white font-medium rounded-lg shadow-md hover:shadow-lg transition-all cursor-pointer"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200 shrink-0">
        <div className="max-w-full mx-auto px-4 sm:px-6 py-3 sm:py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate("/dashboard")}
              className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 19l-7-7 7-7"
                />
              </svg>
            </button>
            <div>
              <h1 className="text-xl font-bold text-gray-800">
                {workspace?.name || "Board"}
              </h1>
              <p className="text-xs text-gray-400">{board?.name}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-gray-500">{user?.email}</span>
            <span
              className={`px-2.5 py-1 text-xs font-semibold rounded-full ${
                isOwner
                  ? "bg-amber-100 text-amber-700"
                  : "bg-blue-100 text-blue-700"
              }`}
            >
              {isOwner ? "Owner" : "Member"}
            </span>
            {isOwner && (
              <button
                onClick={() => setShowAddColumn(true)}
                className="px-4 py-2 bg-gradient-to-r from-cyan-500 to-blue-400 text-white text-sm font-medium rounded-lg shadow-sm hover:shadow-md transition-all cursor-pointer"
              >
                + Add Column
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Board */}
      <main className="flex-1 overflow-x-auto p-6">
        <DragDropContext onDragEnd={handleDragEnd}>
          <div className="flex gap-5 min-h-[calc(100vh-120px)]">
            {columns.map((col) => (
              <Column
                key={col.id}
                column={col}
                teamId={teamId}
                boardId={board.id}
                columns={columns}
                isOwner={isOwner}
              />
            ))}

            {/* Add Column Placeholder (Owner only) */}
            {isOwner && (
              <div
                onClick={() => setShowAddColumn(true)}
                className="min-w-[300px] bg-gray-200/50 border-2 border-dashed border-gray-300 rounded-xl flex items-center justify-center cursor-pointer hover:bg-gray-200/80 hover:border-gray-400 transition-all"
              >
                <div className="text-center">
                  <p className="text-3xl text-gray-400 mb-2">+</p>
                  <p className="text-sm text-gray-500 font-medium">
                    Add Column
                  </p>
                </div>
              </div>
            )}
          </div>
        </DragDropContext>
      </main>

      {/* Add Column Modal */}
      {showAddColumn && (
        <AddColumnModal
          onClose={() => setShowAddColumn(false)}
          onAdd={handleAddColumn}
        />
      )}
    </div>
  );
};

export default KanbanBoard;
