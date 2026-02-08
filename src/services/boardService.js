import {
  collection,
  addDoc,
  doc,
  getDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  onSnapshot,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../firebase";

// ─── Board ───

// Create a default board with 3 columns when a workspace is first opened
export const createDefaultBoard = async (teamId) => {
  const boardRef = await addDoc(collection(db, "teams", teamId, "boards"), {
    name: "Main Board",
    createdAt: serverTimestamp(),
  });

  const defaultColumns = [
    { name: "To Do", order: 0 },
    { name: "In Progress", order: 1 },
    { name: "Done", order: 2 },
  ];

  for (const col of defaultColumns) {
    await addDoc(
      collection(db, "teams", teamId, "boards", boardRef.id, "columns"),
      {
        name: col.name,
        order: col.order,
        createdAt: serverTimestamp(),
      },
    );
  }

  return boardRef.id;
};

// Get or create the board for a team
export const getOrCreateBoard = async (teamId) => {
  const boardsRef = collection(db, "teams", teamId, "boards");
  const snapshot = await getDocs(boardsRef);

  if (!snapshot.empty) {
    const boardDoc = snapshot.docs[0];
    return { id: boardDoc.id, ...boardDoc.data() };
  }

  // Create default board
  const boardId = await createDefaultBoard(teamId);
  return { id: boardId, name: "Main Board" };
};

// ─── Columns ───

// Listen to columns in real-time
export const subscribeToColumns = (teamId, boardId, callback) => {
  const colsRef = collection(db, "teams", teamId, "boards", boardId, "columns");
  const q = query(colsRef, orderBy("order", "asc"));

  return onSnapshot(q, (snapshot) => {
    const columns = [];
    snapshot.forEach((docSnap) => {
      columns.push({ id: docSnap.id, ...docSnap.data() });
    });
    callback(columns);
  });
};

// Add a new column
export const addColumn = async (teamId, boardId, name, order) => {
  const colRef = await addDoc(
    collection(db, "teams", teamId, "boards", boardId, "columns"),
    {
      name,
      order,
      createdAt: serverTimestamp(),
    },
  );
  return colRef.id;
};

// Delete a column and its tasks
export const deleteColumn = async (teamId, boardId, columnId) => {
  // Delete all tasks in the column first
  const tasksRef = collection(
    db,
    "teams",
    teamId,
    "boards",
    boardId,
    "columns",
    columnId,
    "tasks",
  );
  const taskSnap = await getDocs(tasksRef);
  for (const taskDoc of taskSnap.docs) {
    await deleteDoc(taskDoc.ref);
  }
  // Delete the column
  await deleteDoc(
    doc(db, "teams", teamId, "boards", boardId, "columns", columnId),
  );
};

// ─── Tasks ───

// Listen to tasks in a column in real-time
export const subscribeToTasks = (teamId, boardId, columnId, callback) => {
  const tasksRef = collection(
    db,
    "teams",
    teamId,
    "boards",
    boardId,
    "columns",
    columnId,
    "tasks",
  );
  const q = query(tasksRef, orderBy("createdAt", "asc"));

  return onSnapshot(q, (snapshot) => {
    const tasks = [];
    snapshot.forEach((docSnap) => {
      tasks.push({ id: docSnap.id, ...docSnap.data() });
    });
    callback(tasks);
  });
};

// Add a task
export const addTask = async (teamId, boardId, columnId, taskData) => {
  const taskRef = await addDoc(
    collection(
      db,
      "teams",
      teamId,
      "boards",
      boardId,
      "columns",
      columnId,
      "tasks",
    ),
    {
      ...taskData,
      createdAt: serverTimestamp(),
    },
  );
  return taskRef.id;
};

// Update a task
export const updateTask = async (teamId, boardId, columnId, taskId, data) => {
  await updateDoc(
    doc(
      db,
      "teams",
      teamId,
      "boards",
      boardId,
      "columns",
      columnId,
      "tasks",
      taskId,
    ),
    data,
  );
};

// Delete a task
export const deleteTask = async (teamId, boardId, columnId, taskId) => {
  await deleteDoc(
    doc(
      db,
      "teams",
      teamId,
      "boards",
      boardId,
      "columns",
      columnId,
      "tasks",
      taskId,
    ),
  );
};

// Move a task to a different column
export const moveTask = async (
  teamId,
  boardId,
  fromColumnId,
  toColumnId,
  taskId,
) => {
  // Get the task data
  const taskRef = doc(
    db,
    "teams",
    teamId,
    "boards",
    boardId,
    "columns",
    fromColumnId,
    "tasks",
    taskId,
  );
  const taskSnap = await getDoc(taskRef);
  if (!taskSnap.exists()) throw new Error("Task not found");

  const taskData = taskSnap.data();

  // Add to new column
  await addDoc(
    collection(
      db,
      "teams",
      teamId,
      "boards",
      boardId,
      "columns",
      toColumnId,
      "tasks",
    ),
    {
      ...taskData,
      movedAt: serverTimestamp(),
    },
  );

  // Delete from old column
  await deleteDoc(taskRef);
};
