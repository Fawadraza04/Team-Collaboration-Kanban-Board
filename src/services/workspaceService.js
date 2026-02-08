import {
  collection,
  addDoc,
  doc,
  getDoc,
  getDocs,
  updateDoc,
  query,
  where,
  arrayUnion,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../firebase";

// Create a new workspace/team
export const createWorkspace = async (name, owner) => {
  const docRef = await addDoc(collection(db, "teams"), {
    name,
    ownerID: owner.uid,
    ownerEmail: owner.email,
    members: [{ uid: owner.uid, email: owner.email, role: "owner" }],
    createdAt: serverTimestamp(),
  });
  return docRef.id;
};

// Get all workspaces a user belongs to
export const getUserWorkspaces = async (uid) => {
  const teamsRef = collection(db, "teams");

  // Query all teams and filter client-side (works for small datasets)
  // For production, use a subcollection or a memberUIDs array field
  const snapshot = await getDocs(teamsRef);
  const workspaces = [];
  snapshot.forEach((docSnap) => {
    const data = docSnap.data();
    const isMember = data.members?.some((m) => m.uid === uid);
    if (isMember) {
      workspaces.push({ id: docSnap.id, ...data });
    }
  });
  return workspaces;
};

// Invite a member by email
export const inviteMemberByEmail = async (teamId, email) => {
  // Check if user exists in Firestore
  const usersRef = collection(db, "users");
  const q = query(usersRef, where("email", "==", email));
  const snapshot = await getDocs(q);

  if (snapshot.empty) {
    throw new Error("No user found with this email. They must sign up first.");
  }

  const invitedUser = snapshot.docs[0].data();

  // Check if already a member
  const teamRef = doc(db, "teams", teamId);
  const teamSnap = await getDoc(teamRef);
  const teamData = teamSnap.data();

  const alreadyMember = teamData.members?.some(
    (m) => m.uid === invitedUser.uid,
  );
  if (alreadyMember) {
    throw new Error("This user is already a member of this workspace.");
  }

  // Add member
  await updateDoc(teamRef, {
    members: arrayUnion({
      uid: invitedUser.uid,
      email: invitedUser.email,
      role: "member",
    }),
  });

  return invitedUser;
};

// Get workspace by ID
export const getWorkspaceById = async (teamId) => {
  const teamRef = doc(db, "teams", teamId);
  const teamSnap = await getDoc(teamRef);
  if (!teamSnap.exists()) {
    throw new Error("Workspace not found");
  }
  return { id: teamSnap.id, ...teamSnap.data() };
};
