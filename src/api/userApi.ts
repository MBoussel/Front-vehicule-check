import { http } from "./http";

export type ManagedUserRole = "admin" | "agent";

export interface ManagedUser {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  role: ManagedUserRole;
  created_at: string;
  updated_at: string;
}

export interface UserPayload {
  first_name: string;
  last_name: string;
  email: string;
  role: ManagedUserRole;
  password?: string;
}

export async function getUsers(): Promise<ManagedUser[]> {
  const response = await http.get<ManagedUser[]>("/users/");
  return response.data;
}

export async function createUser(payload: UserPayload & { password: string }): Promise<ManagedUser> {
  const response = await http.post<ManagedUser>("/users/", payload);
  return response.data;
}

export async function updateUser(userId: number, payload: Partial<UserPayload>): Promise<ManagedUser> {
  const response = await http.put<ManagedUser>(`/users/${userId}`, payload);
  return response.data;
}

export async function deleteUser(userId: number): Promise<void> {
  await http.delete(`/users/${userId}`);
}
