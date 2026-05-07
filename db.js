const fs = require('fs');
const path = require('path');

const DB_FILE = process.env.DB_PATH || path.join(__dirname, 'data.json');
const defaultData = {
  users: [],
  projects: [],
  project_members: [],
  tasks: [],
  _counters: { users: 0, projects: 0, project_members: 0, tasks: 0 }
};

function load() {
  try {
    if (fs.existsSync(DB_FILE)) {
      return JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
    }
  } catch (e) {
    console.error('Failed to load DB file', e);
  }
  return JSON.parse(JSON.stringify(defaultData));
}

function save(data) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
}

const db = {
  createUser({ name, email, password, role }) {
    const data = load();
    if (data.users.find(u => u.email === email)) throw new Error('UNIQUE_EMAIL');
    const id = ++data._counters.users;
    const user = { id, name, email, password, role, created_at: new Date().toISOString() };
    data.users.push(user);
    save(data);
    return user;
  },

  getUserByEmail(email) {
    return load().users.find(u => u.email === email) || null;
  },

  getUserById(id) {
    return load().users.find(u => u.id === id) || null;
  },

  getAllUsers() {
    return load().users.map(({ password, ...u }) => u).sort((a, b) => a.name.localeCompare(b.name));
  },

  createProject({ name, description, category, owner_id }) {
    const data = load();
    const id = ++data._counters.projects;
    const project = { id, name, description, category: category || 'General', owner_id, created_at: new Date().toISOString() };
    data.projects.push(project);
    const mid = ++data._counters.project_members;
    data.project_members.push({ id: mid, project_id: id, user_id: owner_id, role: 'admin' });
    save(data);
    return project;
  },

  getProjectsForUser(userId) {
    const data = load();
    const ids = new Set([
      ...data.projects.filter(p => p.owner_id === userId).map(p => p.id),
      ...data.project_members.filter(m => m.user_id === userId).map(m => m.project_id)
    ]);
    return [...ids].map(pid => {
      const p = data.projects.find(x => x.id === pid);
      if (!p) return null;
      const owner = data.users.find(u => u.id === p.owner_id);
      const tasks = data.tasks.filter(t => t.project_id === pid);
      return {
        ...p,
        owner_name: owner?.name,
        task_count: tasks.length,
        done_count: tasks.filter(t => t.status === 'done').length
      };
    }).filter(Boolean).sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  },

  getProjectById(id) {
    const data = load();
    const p = data.projects.find(x => x.id === id);
    if (!p) return null;
    const owner = data.users.find(u => u.id === p.owner_id);
    const members = data.project_members.filter(m => m.project_id === id).map(m => {
      const u = data.users.find(x => x.id === m.user_id);
      return u ? { id: u.id, name: u.name, email: u.email, role: u.role, project_role: m.role } : null;
    }).filter(Boolean);
    return { ...p, owner_name: owner?.name, members };
  },

  addProjectMember(projectId, userId) {
    const data = load();
    if (data.project_members.find(m => m.project_id === projectId && m.user_id === userId)) return;
    const id = ++data._counters.project_members;
    data.project_members.push({ id, project_id: projectId, user_id: userId, role: 'member' });
    save(data);
  },

  deleteProject(id) {
    const data = load();
    data.projects = data.projects.filter(p => p.id !== id);
    data.tasks = data.tasks.filter(t => t.project_id !== id);
    data.project_members = data.project_members.filter(m => m.project_id !== id);
    save(data);
  },

  createTask({ title, description, project_id, assigned_to, created_by, status, priority, due_date }) {
    const data = load();
    const id = ++data._counters.tasks;
    const task = {
      id,
      title,
      description: description || '',
      project_id,
      assigned_to: assigned_to ? parseInt(assigned_to) : null,
      created_by,
      status: status || 'todo',
      priority: priority || 'medium',
      due_date: due_date || null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    data.tasks.push(task);
    save(data);
    return this._enrich(task, data);
  },

  updateTask(id, fields) {
    const data = load();
    const idx = data.tasks.findIndex(t => t.id === id);
    if (idx === -1) return null;
    data.tasks[idx] = {
      ...data.tasks[idx],
      ...fields,
      assigned_to: fields.assigned_to !== undefined ? (fields.assigned_to ? parseInt(fields.assigned_to) : null) : data.tasks[idx].assigned_to,
      updated_at: new Date().toISOString()
    };
    save(data);
    return this._enrich(data.tasks[idx], data);
  },

  updateTaskStatus(id, status) {
    return this.updateTask(id, { status });
  },

  deleteTask(id) {
    const data = load();
    data.tasks = data.tasks.filter(t => t.id !== id);
    save(data);
  },

  getTasksByProject(projectId) {
    const data = load();
    return data.tasks.filter(t => t.project_id === parseInt(projectId)).map(t => this._enrich(t, data)).sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  },

  getMyTasks(userId) {
    const data = load();
    return data.tasks.filter(t => t.assigned_to === userId).map(t => {
      const project = data.projects.find(p => p.id === t.project_id);
      return { ...this._enrich(t, data), project_name: project?.name };
    });
  },

  getStats(userId) {
    const data = load();
    const tasks = data.tasks.filter(t => t.assigned_to === userId || t.created_by === userId);
    const byStatus = ['todo', 'inprogress', 'done'].map(s => ({ status: s, count: tasks.filter(t => t.status === s).length }));
    const now = new Date(); now.setHours(0,0,0,0);
    const overdue = tasks.filter(t => t.due_date && new Date(t.due_date) < now && t.status !== 'done').length;
    return { total: tasks.length, byStatus, overdue };
  },

  _enrich(task, data) {
    const assignee = task.assigned_to ? data.users.find(u => u.id === task.assigned_to) : null;
    const creator = data.users.find(u => u.id === task.created_by);
    return {
      ...task,
      assigned_to_name: assignee?.name || null,
      created_by_name: creator?.name || null
    };
  }
};

module.exports = db;
