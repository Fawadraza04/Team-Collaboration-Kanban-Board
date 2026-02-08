import React, { useState } from "react";
import { deleteTask } from "../services/boardService";
import TaskDetailModal from "./TaskDetailModal";

const TaskCard = ({ task, teamId, boardId, columnId, columns, isOwner }) => {
  const [showMenu, setShowMenu] = useState(false);
  const [showDetail, setShowDetail] = useState(false);

  const handleDelete = async () => {
    await deleteTask(teamId, boardId, columnId, task.id);
  };

  const getPriorityColor = () => {
    switch (task.priority) {
      case "high":
        return "bg-red-100 text-red-600";
      case "medium":
        return "bg-yellow-100 text-yellow-600";
      case "low":
        return "bg-green-100 text-green-600";
      default:
        return "bg-gray-100 text-gray-600";
    }
  };

  return (
    <>
      <div
        onClick={() => setShowDetail(true)}
        className="bg-white rounded-lg p-4 shadow-sm border border-gray-100 hover:shadow-md transition-shadow group cursor-pointer"
      >
        {" "}
        {/* Header */}
        <div className="flex items-start justify-between mb-2">
          <h4 className="text-sm font-semibold text-gray-800 flex-1 pr-2">
            {task.title}
          </h4>
          <div className="relative">
            <button
              onClick={(e) => {
                e.stopPropagation();
                setShowMenu(!showMenu);
              }}
              className="p-1 text-gray-300 hover:text-gray-500 rounded opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
            >
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
              </svg>
            </button>
            {showMenu && (
              <div className="absolute right-0 top-6 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-10 w-32">
                {isOwner && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowMenu(false);
                      handleDelete();
                    }}
                    className="w-full text-left px-4 py-2 text-sm text-red-500 hover:bg-red-50 cursor-pointer"
                  >
                    Delete
                  </button>
                )}
                {!isOwner && (
                  <p className="px-4 py-2 text-sm text-gray-400">No actions</p>
                )}
              </div>
            )}
          </div>
        </div>
        {/* Description */}
        {task.description && (
          <p className="text-xs text-gray-500 mb-3 line-clamp-2">
            {task.description}
          </p>
        )}
        {/* Footer */}
        <div className="flex items-center justify-between flex-wrap gap-1">
          {task.priority && (
            <span
              className={`text-xs font-medium px-2 py-0.5 rounded-full ${getPriorityColor()}`}
            >
              {task.priority}
            </span>
          )}
          {task.deadline && (
            <span className="text-xs text-gray-400 flex items-center gap-1">
              <svg
                className="w-3 h-3"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
              {task.deadline}
            </span>
          )}
          {task.assignee && (
            <span className="text-xs bg-cyan-50 text-cyan-600 px-2 py-0.5 rounded-full">
              {task.assignee}
            </span>
          )}
        </div>
      </div>

      {/* Task Detail Modal */}
      {showDetail && (
        <TaskDetailModal
          task={task}
          teamId={teamId}
          boardId={boardId}
          columnId={columnId}
          columns={columns}
          isOwner={isOwner}
          onClose={() => setShowDetail(false)}
        />
      )}
    </>
  );
};

export default TaskCard;
