import React, { useState, useEffect } from "react";
import { Droppable, Draggable } from "@hello-pangea/dnd";
import { subscribeToTasks, deleteColumn } from "../services/boardService";
import TaskCard from "./TaskCard";
import AddTaskModal from "./AddTaskModal";

const Column = ({ column, teamId, boardId, columns, isOwner }) => {
  const [tasks, setTasks] = useState([]);
  const [showAddTask, setShowAddTask] = useState(false);
  const [showMenu, setShowMenu] = useState(false);

  useEffect(() => {
    const unsubscribe = subscribeToTasks(teamId, boardId, column.id, (t) => {
      setTasks(t);
    });
    return () => unsubscribe();
  }, [teamId, boardId, column.id]);

  const handleDelete = async () => {
    if (window.confirm(`Delete "${column.name}" and all its tasks?`)) {
      await deleteColumn(teamId, boardId, column.id);
    }
  };

  // Column header color based on name
  const getHeaderColor = () => {
    const name = column.name.toLowerCase();
    if (name.includes("to do") || name.includes("todo")) return "bg-blue-500";
    if (name.includes("in progress") || name.includes("progress"))
      return "bg-yellow-500";
    if (name.includes("done") || name.includes("complete"))
      return "bg-green-500";
    return "bg-cyan-500";
  };

  return (
    <div className="min-w-[300px] w-[300px] bg-gray-50 rounded-xl flex flex-col shadow-sm border border-gray-200">
      {/* Column Header */}
      <div className="p-4 shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className={`w-3 h-3 rounded-full ${getHeaderColor()}`}></div>
            <h3 className="font-semibold text-gray-800">{column.name}</h3>
            <span className="text-xs bg-gray-200 text-gray-600 px-2 py-0.5 rounded-full">
              {tasks.length}
            </span>
          </div>
          <div className="relative">
            {isOwner && (
              <>
                <button
                  onClick={() => setShowMenu(!showMenu)}
                  className="p-1 text-gray-400 hover:text-gray-600 rounded cursor-pointer"
                >
                  <svg
                    className="w-5 h-5"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
                  </svg>
                </button>
                {showMenu && (
                  <div className="absolute right-0 top-8 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-10 w-36">
                    <button
                      onClick={() => {
                        setShowMenu(false);
                        handleDelete();
                      }}
                      className="w-full text-left px-4 py-2 text-sm text-red-500 hover:bg-red-50 cursor-pointer"
                    >
                      Delete Column
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Tasks */}
      <Droppable droppableId={column.id}>
        {(provided, snapshot) => (
          <div
            ref={provided.innerRef}
            {...provided.droppableProps}
            className={`flex-1 overflow-y-auto px-3 pb-3 space-y-3 transition-colors ${
              snapshot.isDraggingOver ? "bg-cyan-50/50" : ""
            }`}
          >
            {tasks.map((task, index) => (
              <Draggable
                key={task.id}
                draggableId={`task-${column.id}-${task.id}`}
                index={index}
              >
                {(provided, snapshot) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.draggableProps}
                    {...provided.dragHandleProps}
                  >
                    <TaskCard
                      task={task}
                      teamId={teamId}
                      boardId={boardId}
                      columnId={column.id}
                      columns={columns}
                      isOwner={isOwner}
                    />
                  </div>
                )}
              </Draggable>
            ))}
            {provided.placeholder}
          </div>
        )}
      </Droppable>

      {/* Add Task Button */}
      <div className="p-3 shrink-0">
        <button
          onClick={() => setShowAddTask(true)}
          className="w-full py-2.5 border-2 border-dashed border-gray-300 text-gray-500 text-sm font-medium rounded-lg hover:border-cyan-400 hover:text-cyan-500 hover:bg-cyan-50/50 transition-all cursor-pointer"
        >
          + Add Task
        </button>
      </div>

      {/* Add Task Modal */}
      {showAddTask && (
        <AddTaskModal
          teamId={teamId}
          boardId={boardId}
          columnId={column.id}
          onClose={() => setShowAddTask(false)}
        />
      )}
    </div>
  );
};

export default Column;
