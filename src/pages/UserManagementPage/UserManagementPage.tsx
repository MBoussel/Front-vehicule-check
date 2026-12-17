import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useAuth } from "../../hooks/useAuth";
import {
  createUser,
  deleteUser,
  getUsers,
  updateUser,
  type ManagedUser,
  type ManagedUserRole,
} from "../../api/userApi";
import "./UserManagementPage.css";

const emptyForm = {
  first_name: "",
  last_name: "",
  email: "",
  role: "agent" as ManagedUserRole,
  password: "",
};

function UserManagementPage() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadUsers = useCallback(async () => {
    setIsLoading(true);
    try {
      setUsers(await getUsers());
      setError("");
    } catch {
      setError("Impossible de charger les comptes.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  function resetForm() {
    setForm(emptyForm);
    setEditingId(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSaving(true);
    setError("");
    setSuccess("");
    try {
      if (editingId === null) {
        if (!form.password.trim()) {
          setError("Un mot de passe est obligatoire pour créer un compte.");
          return;
        }
        await createUser({ ...form, password: form.password });
        setSuccess("Compte créé.");
      } else {
        const payload = {
          first_name: form.first_name,
          last_name: form.last_name,
          email: form.email,
          role: form.role,
          ...(form.password.trim() ? { password: form.password } : {}),
        };
        await updateUser(editingId, payload);
        setSuccess("Compte mis à jour.");
      }
      resetForm();
      await loadUsers();
    } catch {
      setError("Impossible d’enregistrer ce compte. Vérifie notamment que l’adresse e-mail n’est pas déjà utilisée.");
    } finally {
      setIsSaving(false);
    }
  }

  function startEdit(user: ManagedUser) {
    setEditingId(user.id);
    setForm({
      first_name: user.first_name,
      last_name: user.last_name,
      email: user.email,
      role: user.role,
      password: "",
    });
    setError("");
    setSuccess("");
  }

  async function handleDelete(user: ManagedUser) {
    if (!window.confirm(`Supprimer le compte de ${user.first_name} ${user.last_name} ?`)) return;
    setError("");
    setSuccess("");
    try {
      await deleteUser(user.id);
      if (editingId === user.id) resetForm();
      setSuccess("Compte supprimé.");
      await loadUsers();
    } catch {
      setError("Impossible de supprimer ce compte. Il est peut-être encore associé à des états des lieux.");
    }
  }

  return (
    <section className="user-management">
      <header className="user-management__header">
        <div>
          <p className="user-management__eyebrow">Administration</p>
          <h2>Gestion des agents</h2>
          <p>Créer les accès de l’équipe et gérer les rôles.</p>
        </div>
      </header>

      <div className="user-management__layout">
        <form className="user-management__form" onSubmit={handleSubmit}>
          <h3>{editingId === null ? "Créer un compte" : "Modifier le compte"}</h3>
          <label>Prénom<input required value={form.first_name} onChange={e => setForm(v => ({...v,first_name:e.target.value}))} /></label>
          <label>Nom<input required value={form.last_name} onChange={e => setForm(v => ({...v,last_name:e.target.value}))} /></label>
          <label>E-mail<input required type="email" value={form.email} onChange={e => setForm(v => ({...v,email:e.target.value}))} /></label>
          <label>Rôle<select value={form.role} onChange={e => setForm(v => ({...v,role:e.target.value as ManagedUserRole}))}><option value="agent">Agent</option><option value="admin">Administrateur</option></select></label>
          <label>{editingId === null ? "Mot de passe" : "Nouveau mot de passe (facultatif)"}<input type="password" autoComplete="new-password" required={editingId === null} value={form.password} onChange={e => setForm(v => ({...v,password:e.target.value}))} /></label>
          <div className="user-management__form-actions">
            <button type="submit" disabled={isSaving}>{isSaving ? "Enregistrement..." : editingId === null ? "Créer le compte" : "Enregistrer"}</button>
            {editingId !== null ? <button type="button" className="user-management__secondary" onClick={resetForm}>Annuler</button> : null}
          </div>
        </form>

        <section className="user-management__list">
          <h3>Comptes existants</h3>
          {isLoading ? <p>Chargement...</p> : users.length === 0 ? <p>Aucun compte.</p> : users.map(user => (
            <article className="user-management__user" key={user.id}>
              <div>
                <strong>{user.first_name} {user.last_name}</strong>
                <span>{user.email}</span>
                <small>{user.role === "admin" ? "Administrateur" : "Agent"}</small>
              </div>
              <div className="user-management__user-actions">
                <button type="button" onClick={() => startEdit(user)}>Modifier</button>
                {user.id !== currentUser?.id ? <button type="button" className="user-management__danger" onClick={() => void handleDelete(user)}>Supprimer</button> : null}
              </div>
            </article>
          ))}
        </section>
      </div>
      {error ? <p className="user-management__message user-management__message--error">{error}</p> : null}
      {success ? <p className="user-management__message">{success}</p> : null}
    </section>
  );
}

export default UserManagementPage;
