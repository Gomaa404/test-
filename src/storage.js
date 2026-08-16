// LocalStorage Data Manager & Demo Data Seeder

const STORAGE_KEY = 'taskflow_tasks_v1';
const CATEGORIES_KEY = 'taskflow_categories_v1';
const SETTINGS_KEY = 'taskflow_settings_v1';

const DEFAULT_CATEGORIES = [
  { id: 'work', name: 'Work', color: '#6366f1', icon: 'briefcase' },
  { id: 'personal', name: 'Personal', color: '#ec4899', icon: 'user' },
  { id: 'shopping', name: 'Shopping', color: '#10b981', icon: 'shopping-bag' },
  { id: 'health', name: 'Health', color: '#f59e0b', icon: 'activity' },
  { id: 'project', name: 'Project', color: '#8b5cf6', icon: 'folder' }
];

const DEMO_TASKS = [
  {
    id: 'demo-1',
    title: '🚀 Launch TaskFlow Web Application',
    description: 'Review responsive design, glassmorphism aesthetics, and test all interactive features.',
    dueDate: new Date(Date.now() + 86400000).toISOString().split('T')[0], // Tomorrow
    priority: 'urgent',
    category: 'project',
    completed: false,
    starred: true,
    subtasks: [
      { id: 'st-1', title: 'Verify sound effects', completed: true },
      { id: 'st-2', title: 'Test drag and drop reordering', completed: true },
      { id: 'st-3', title: 'Check dark & light mode toggles', completed: false }
    ],
    createdAt: new Date().toISOString()
  },
  {
    id: 'demo-2',
    title: '📊 Prepare Quarterly Performance Report',
    description: 'Gather metrics from analytics dashboard and draft summary for team presentation.',
    dueDate: new Date().toISOString().split('T')[0], // Today
    priority: 'high',
    category: 'work',
    completed: false,
    starred: false,
    subtasks: [
      { id: 'st-4', title: 'Export monthly statistics', completed: true },
      { id: 'st-5', title: 'Create summary charts', completed: false }
    ],
    createdAt: new Date(Date.now() - 3600000 * 5).toISOString()
  },
  {
    id: 'demo-3',
    title: '🏃 Daily 30-Minute Morning Jog',
    description: 'Stay active and energized! Track distance with fitness watch.',
    dueDate: new Date().toISOString().split('T')[0],
    priority: 'medium',
    category: 'health',
    completed: true,
    starred: true,
    subtasks: [],
    createdAt: new Date(Date.now() - 3600000 * 24).toISOString()
  },
  {
    id: 'demo-4',
    title: '🛒 Buy Weekly Fresh Groceries',
    description: 'Almond milk, avocados, whole grain bread, organic apples, and green tea.',
    dueDate: new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0],
    priority: 'low',
    category: 'shopping',
    completed: false,
    starred: false,
    subtasks: [
      { id: 'st-6', title: 'Organic Produce', completed: false },
      { id: 'st-7', title: 'Pantry items', completed: false }
    ],
    createdAt: new Date(Date.now() - 3600000 * 12).toISOString()
  }
];

export class TaskStore {
  constructor() {
    this.tasks = this.loadTasks();
    this.categories = this.loadCategories();
    this.settings = this.loadSettings();
  }

  loadTasks() {
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) {
      this.saveTasks(DEMO_TASKS);
      return DEMO_TASKS;
    }
    try {
      return JSON.parse(data);
    } catch (e) {
      console.error('Failed to parse tasks storage', e);
      return DEMO_TASKS;
    }
  }

  saveTasks(tasks = this.tasks) {
    this.tasks = tasks;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.tasks));
  }

  loadCategories() {
    const data = localStorage.getItem(CATEGORIES_KEY);
    if (!data) {
      localStorage.setItem(CATEGORIES_KEY, JSON.stringify(DEFAULT_CATEGORIES));
      return DEFAULT_CATEGORIES;
    }
    try {
      return JSON.parse(data);
    } catch (e) {
      return DEFAULT_CATEGORIES;
    }
  }

  saveCategories(categories = this.categories) {
    this.categories = categories;
    localStorage.setItem(CATEGORIES_KEY, JSON.stringify(this.categories));
  }

  loadSettings() {
    const data = localStorage.getItem(SETTINGS_KEY);
    const defaults = { theme: 'dark', sound: true, view: 'list' };
    if (!data) return defaults;
    try {
      return { ...defaults, ...JSON.parse(data) };
    } catch (e) {
      return defaults;
    }
  }

  saveSettings(settings) {
    this.settings = { ...this.settings, ...settings };
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(this.settings));
  }

  addTask(taskData) {
    const newTask = {
      id: 'task-' + Date.now() + '-' + Math.random().toString(36).substr(2, 5),
      title: taskData.title || 'Untitled Task',
      description: taskData.description || '',
      dueDate: taskData.dueDate || '',
      priority: taskData.priority || 'medium',
      category: taskData.category || 'personal',
      completed: false,
      starred: !!taskData.starred,
      subtasks: taskData.subtasks || [],
      createdAt: new Date().toISOString()
    };
    this.tasks.unshift(newTask);
    this.saveTasks();
    return newTask;
  }

  updateTask(id, updates) {
    const index = this.tasks.findIndex(t => t.id === id);
    if (index !== -1) {
      this.tasks[index] = { ...this.tasks[index], ...updates };
      this.saveTasks();
      return this.tasks[index];
    }
    return null;
  }

  deleteTask(id) {
    this.tasks = this.tasks.filter(t => t.id !== id);
    this.saveTasks();
  }

  clearCompleted() {
    this.tasks = this.tasks.filter(t => !t.completed);
    this.saveTasks();
  }

  resetDemoData() {
    this.tasks = [...DEMO_TASKS];
    this.categories = [...DEFAULT_CATEGORIES];
    this.saveTasks();
    this.saveCategories();
  }

  addCategory(category) {
    if (!category.id) {
      category.id = 'cat-' + Date.now();
    }
    this.categories.push(category);
    this.saveCategories();
    return category;
  }

  getStats() {
    const total = this.tasks.length;
    const completed = this.tasks.filter(t => t.completed).length;
    const pending = total - completed;
    const todayStr = new Date().toISOString().split('T')[0];
    const today = this.tasks.filter(t => t.dueDate === todayStr && !t.completed).length;
    const overdue = this.tasks.filter(t => t.dueDate && t.dueDate < todayStr && !t.completed).length;

    const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;

    return { total, completed, pending, today, overdue, percentage };
  }

  exportData() {
    return JSON.stringify({
      version: 1,
      exportedAt: new Date().toISOString(),
      tasks: this.tasks,
      categories: this.categories
    }, null, 2);
  }

  importData(jsonString) {
    try {
      const data = JSON.parse(jsonString);
      if (Array.isArray(data.tasks)) {
        this.tasks = data.tasks;
        this.saveTasks();
      }
      if (Array.isArray(data.categories)) {
        this.categories = data.categories;
        this.saveCategories();
      }
      return true;
    } catch (e) {
      console.error('Failed to import JSON', e);
      return false;
    }
  }
}

export const taskStore = new TaskStore();
