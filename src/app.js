import confetti from 'canvas-confetti';
import { taskStore } from './storage.js';
import { sounds } from './sound.js';

export class App {
  constructor() {
    this.currentViewFilter = 'all';
    this.currentCategoryFilter = null;
    this.searchQuery = '';
    this.priorityFilter = 'all';
    this.sortBy = 'dueDate-asc';
    this.editingTaskId = null;
    this.modalSubtasks = [];

    this.initElements();
    this.initEvents();
    this.applyTheme(taskStore.settings.theme);
    sounds.enabled = taskStore.settings.sound;

    this.render();
  }

  initElements() {
    // App Layout
    this.sidebar = document.getElementById('sidebar');
    this.mobileOverlay = document.getElementById('mobile-overlay');
    this.sidebarToggleBtn = document.getElementById('sidebar-toggle-btn');
    this.sidebarCloseBtn = document.getElementById('sidebar-close-btn');

    // Navigation Links
    this.navItems = document.querySelectorAll('.nav-item[data-view-filter]');
    this.categoriesNavList = document.getElementById('categories-nav-list');
    this.categoryPillsBar = document.getElementById('category-pills-bar');

    // Quick Add
    this.quickForm = document.getElementById('quick-add-form');
    this.quickTitleInput = document.getElementById('quick-title');
    this.quickCategorySelect = document.getElementById('quick-category');
    this.quickPrioritySelect = document.getElementById('quick-priority');
    this.quickDateInput = document.getElementById('quick-date');

    // Main Header Controls
    this.searchInput = document.getElementById('search-input');
    this.filterPrioritySelect = document.getElementById('filter-priority');
    this.sortBySelect = document.getElementById('sort-by');
    this.btnExport = document.getElementById('btn-export');
    this.importFileInput = document.getElementById('import-file-input');
    this.btnMoreMenu = document.getElementById('btn-more-menu');
    this.moreDropdown = document.getElementById('more-dropdown');
    this.btnClearCompleted = document.getElementById('btn-clear-completed');
    this.btnResetDemo = document.getElementById('btn-reset-demo');

    // Dashboard Banner
    this.greetingHeading = document.getElementById('greeting-heading');
    this.greetingSubtext = document.getElementById('greeting-subtext');
    this.displayDayName = document.getElementById('display-day-name');
    this.displayFullDate = document.getElementById('display-full-date');

    // Task List & Empty State
    this.taskList = document.getElementById('task-list');
    this.emptyState = document.getElementById('empty-state');
    this.emptyTitle = document.getElementById('empty-title');
    this.emptyDescription = document.getElementById('empty-description');
    this.emptyActionBtn = document.getElementById('empty-action-btn');

    // Sidebar Stats & Controls
    this.statsPercentage = document.getElementById('stats-percentage');
    this.statsProgressFill = document.getElementById('stats-progress-fill');
    this.statsTasksSummary = document.getElementById('stats-tasks-summary');
    this.themeToggleBtn = document.getElementById('theme-toggle-btn');
    this.soundToggleBtn = document.getElementById('sound-toggle-btn');

    // Task Modal
    this.btnNewTaskModal = document.getElementById('btn-new-task-modal');
    this.taskModal = document.getElementById('task-modal');
    this.taskModalForm = document.getElementById('task-modal-form');
    this.modalTitle = document.getElementById('modal-title');
    this.modalTaskId = document.getElementById('modal-task-id');
    this.modalInputTitle = document.getElementById('modal-input-title');
    this.modalInputDesc = document.getElementById('modal-input-desc');
    this.modalSelectCategory = document.getElementById('modal-select-category');
    this.modalSelectPriority = document.getElementById('modal-select-priority');
    this.modalInputDate = document.getElementById('modal-input-date');
    this.modalSubtaskInput = document.getElementById('modal-subtask-input');
    this.btnAddModalSubtask = document.getElementById('btn-add-modal-subtask');
    this.modalSubtasksList = document.getElementById('modal-subtasks-list');
    this.modalSubtasksCount = document.getElementById('modal-subtasks-count');

    // Category Modal
    this.btnAddCategoryOpen = document.getElementById('btn-add-category-open');
    this.categoryModal = document.getElementById('category-modal');
    this.categoryModalForm = document.getElementById('category-modal-form');
    this.catNameInput = document.getElementById('cat-name-input');
    this.catColorInput = document.getElementById('cat-color-input');

    // Toast Container
    this.toastContainer = document.getElementById('toast-container');
  }

  initEvents() {
    // Mobile Drawer
    this.sidebarToggleBtn?.addEventListener('click', () => this.toggleMobileSidebar(true));
    this.sidebarCloseBtn?.addEventListener('click', () => this.toggleMobileSidebar(false));
    this.mobileOverlay?.addEventListener('click', () => this.toggleMobileSidebar(false));

    // Nav Item Clicks
    this.navItems.forEach(item => {
      item.addEventListener('click', (e) => {
        e.preventDefault();
        this.navItems.forEach(i => i.classList.remove('active'));
        item.classList.add('active');
        this.currentViewFilter = item.getAttribute('data-view-filter');
        this.currentCategoryFilter = null;
        this.toggleMobileSidebar(false);
        this.render();
      });
    });

    // Search Input & Cmd+K Shortcut
    this.searchInput?.addEventListener('input', (e) => {
      this.searchQuery = e.target.value.toLowerCase().trim();
      this.renderTaskList();
    });

    window.addEventListener('keydown', (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        this.searchInput?.focus();
      }
    });

    // Filters & Sorting
    this.filterPrioritySelect?.addEventListener('change', (e) => {
      this.priorityFilter = e.target.value;
      this.renderTaskList();
    });

    this.sortBySelect?.addEventListener('change', (e) => {
      this.sortBy = e.target.value;
      this.renderTaskList();
    });

    // Quick Form Add Task
    this.quickForm?.addEventListener('submit', (e) => {
      e.preventDefault();
      const title = this.quickTitleInput.value.trim();
      if (!title) return;

      const newTask = taskStore.addTask({
        title,
        category: this.quickCategorySelect.value,
        priority: this.quickPrioritySelect.value,
        dueDate: this.quickDateInput.value
      });

      sounds.playStartSound();
      this.showToast('Task added successfully', 'success');
      this.quickTitleInput.value = '';
      this.render();
    });

    // Modal Actions
    this.btnNewTaskModal?.addEventListener('click', () => this.openTaskModal());
    this.emptyActionBtn?.addEventListener('click', () => this.openTaskModal());

    document.querySelectorAll('.modal-close-btn').forEach(btn => {
      btn.addEventListener('click', () => this.closeTaskModal());
    });

    this.taskModalForm?.addEventListener('submit', (e) => {
      e.preventDefault();
      this.saveTaskFromModal();
    });

    this.btnAddModalSubtask?.addEventListener('click', () => this.addModalSubtask());
    this.modalSubtaskInput?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        this.addModalSubtask();
      }
    });

    // Category Modal
    this.btnAddCategoryOpen?.addEventListener('click', () => {
      this.categoryModal.classList.remove('hidden');
    });

    document.querySelectorAll('.category-modal-close').forEach(btn => {
      btn.addEventListener('click', () => {
        this.categoryModal.classList.add('hidden');
      });
    });

    this.categoryModalForm?.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = this.catNameInput.value.trim();
      const color = this.catColorInput.value;
      if (!name) return;

      taskStore.addCategory({ name, color, icon: 'folder' });
      this.showToast(`Category "${name}" created`, 'success');
      this.categoryModal.classList.add('hidden');
      this.catNameInput.value = '';
      this.render();
    });

    // More Options Dropdown
    this.btnMoreMenu?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.moreDropdown.classList.toggle('show');
    });

    document.addEventListener('click', () => {
      this.moreDropdown?.classList.remove('show');
    });

    this.btnClearCompleted?.addEventListener('click', () => {
      taskStore.clearCompleted();
      this.showToast('Cleared completed tasks', 'info');
      this.render();
    });

    this.btnResetDemo?.addEventListener('click', () => {
      if (confirm('Reset to initial sample tasks? Your current changes will be restored to default demo data.')) {
        taskStore.resetDemoData();
        this.showToast('Reset to demo data', 'info');
        this.render();
      }
    });

    // Export & Import
    this.btnExport?.addEventListener('click', () => {
      const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(taskStore.exportData());
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute('href', dataStr);
      downloadAnchor.setAttribute('download', `taskflow_backup_${new Date().toISOString().split('T')[0]}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
      this.showToast('Tasks exported to JSON', 'success');
    });

    this.importFileInput?.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = (event) => {
        const success = taskStore.importData(event.target.result);
        if (success) {
          this.showToast('Successfully imported tasks!', 'success');
          this.render();
        } else {
          this.showToast('Invalid JSON file', 'danger');
        }
      };
      reader.readAsText(file);
      e.target.value = '';
    });

    // Theme & Sound Toggle
    this.themeToggleBtn?.addEventListener('click', () => {
      const newTheme = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      this.applyTheme(newTheme);
    });

    this.soundToggleBtn?.addEventListener('click', () => {
      sounds.enabled = !sounds.enabled;
      taskStore.saveSettings({ sound: sounds.enabled });
      this.soundToggleBtn.classList.toggle('active-state', sounds.enabled);
      this.showToast(`Sound FX ${sounds.enabled ? 'Enabled' : 'Muted'}`, 'info');
    });
  }

  applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    taskStore.saveSettings({ theme });
    const themeIcon = document.getElementById('theme-icon');
    if (themeIcon) {
      themeIcon.setAttribute('data-lucide', theme === 'dark' ? 'moon' : 'sun');
      if (window.lucide) window.lucide.createIcons();
    }
  }

  toggleMobileSidebar(open) {
    if (open) {
      this.sidebar.classList.add('open');
      this.mobileOverlay.classList.add('show');
    } else {
      this.sidebar.classList.remove('open');
      this.mobileOverlay.classList.remove('show');
    }
  }

  // --- RENDERING ---

  render() {
    this.renderHeaderGreeting();
    this.renderCategories();
    this.renderCategoryPills();
    this.renderStats();
    this.renderTaskList();

    // Re-initialize Lucide Icons for dynamic content
    if (window.lucide) {
      window.lucide.createIcons();
    }
  }

  renderHeaderGreeting() {
    const now = new Date();
    const hours = now.getHours();
    let greeting = 'Good morning 🌅';
    if (hours >= 12 && hours < 17) greeting = 'Good afternoon ☀️';
    else if (hours >= 17) greeting = 'Good evening 🌙';

    const stats = taskStore.getStats();
    this.greetingHeading.textContent = greeting;
    this.greetingSubtext.textContent = `You have ${stats.today} task${stats.today === 1 ? '' : 's'} due today and ${stats.pending} total pending.`;

    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

    this.displayDayName.textContent = days[now.getDay()];
    this.displayFullDate.textContent = `${months[now.getMonth()]} ${now.getDate()}, ${now.getFullYear()}`;
  }

  renderCategories() {
    // Populate select dropdowns
    const categories = taskStore.categories;

    let selectHTML = '';
    categories.forEach(cat => {
      selectHTML += `<option value="${cat.id}">${cat.name}</option>`;
    });

    if (this.quickCategorySelect) this.quickCategorySelect.innerHTML = selectHTML;
    if (this.modalSelectCategory) this.modalSelectCategory.innerHTML = selectHTML;

    // Populate Sidebar Category Nav
    let navHTML = '';
    categories.forEach(cat => {
      const count = taskStore.tasks.filter(t => t.category === cat.id && !t.completed).length;
      const isSelected = this.currentCategoryFilter === cat.id;

      navHTML += `
        <li class="nav-item ${isSelected ? 'active' : ''}">
          <a href="#" class="nav-link category-link" data-cat-id="${cat.id}">
            <span class="category-dot" style="background-color: ${cat.color}"></span>
            <span class="nav-label">${cat.name}</span>
            <span class="badge">${count}</span>
          </a>
        </li>
      `;
    });

    this.categoriesNavList.innerHTML = navHTML;

    // Attach click events for category navigation links
    this.categoriesNavList.querySelectorAll('.category-link').forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        this.navItems.forEach(i => i.classList.remove('active'));
        const catId = link.getAttribute('data-cat-id');
        this.currentCategoryFilter = catId;
        this.currentViewFilter = 'category';
        this.render();
      });
    });
  }

  renderCategoryPills() {
    const categories = taskStore.categories;
    let pillsHTML = `
      <div class="filter-pill ${!this.currentCategoryFilter ? 'active' : ''}" data-pill-cat="all">
        All Categories
      </div>
    `;

    categories.forEach(cat => {
      const isActive = this.currentCategoryFilter === cat.id;
      pillsHTML += `
        <div class="filter-pill ${isActive ? 'active' : ''}" data-pill-cat="${cat.id}">
          <span class="category-dot" style="background-color: ${cat.color}"></span>
          ${cat.name}
        </div>
      `;
    });

    this.categoryPillsBar.innerHTML = pillsHTML;

    this.categoryPillsBar.querySelectorAll('.filter-pill').forEach(pill => {
      pill.addEventListener('click', () => {
        const catId = pill.getAttribute('data-pill-cat');
        this.currentCategoryFilter = catId === 'all' ? null : catId;
        this.render();
      });
    });
  }

  renderStats() {
    const stats = taskStore.getStats();
    this.statsPercentage.textContent = `${stats.percentage}%`;
    this.statsProgressFill.style.width = `${stats.percentage}%`;
    this.statsTasksSummary.textContent = `${stats.completed} of ${stats.total} completed`;

    // Badges in sidebar nav
    document.getElementById('badge-all').textContent = stats.total;
    document.getElementById('badge-today').textContent = stats.today;
    document.getElementById('badge-upcoming').textContent = taskStore.tasks.filter(t => t.dueDate && t.dueDate > new Date().toISOString().split('T')[0] && !t.completed).length;
    document.getElementById('badge-starred').textContent = taskStore.tasks.filter(t => t.starred).length;
    document.getElementById('badge-completed').textContent = stats.completed;
  }

  getFilteredTasks() {
    let tasks = [...taskStore.tasks];
    const todayStr = new Date().toISOString().split('T')[0];

    // Filter by View
    if (this.currentViewFilter === 'today') {
      tasks = tasks.filter(t => t.dueDate === todayStr);
    } else if (this.currentViewFilter === 'upcoming') {
      tasks = tasks.filter(t => t.dueDate && t.dueDate > todayStr && !t.completed);
    } else if (this.currentViewFilter === 'starred') {
      tasks = tasks.filter(t => t.starred);
    } else if (this.currentViewFilter === 'completed') {
      tasks = tasks.filter(t => t.completed);
    }

    // Filter by Category
    if (this.currentCategoryFilter) {
      tasks = tasks.filter(t => t.category === this.currentCategoryFilter);
    }

    // Filter by Priority
    if (this.priorityFilter !== 'all') {
      tasks = tasks.filter(t => t.priority === this.priorityFilter);
    }

    // Search Query
    if (this.searchQuery) {
      tasks = tasks.filter(t => {
        const matchTitle = t.title.toLowerCase().includes(this.searchQuery);
        const matchDesc = t.description.toLowerCase().includes(this.searchQuery);
        const matchSubtasks = (t.subtasks || []).some(st => st.title.toLowerCase().includes(this.searchQuery));
        return matchTitle || matchDesc || matchSubtasks;
      });
    }

    // Sorting
    const priorityWeight = { urgent: 4, high: 3, medium: 2, low: 1 };

    tasks.sort((a, b) => {
      // Starred tasks first
      if (a.starred !== b.starred) return b.starred ? 1 : -1;

      if (this.sortBy === 'dueDate-asc') {
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return a.dueDate.localeCompare(b.dueDate);
      } else if (this.sortBy === 'dueDate-desc') {
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return b.dueDate.localeCompare(a.dueDate);
      } else if (this.sortBy === 'priority-desc') {
        return (priorityWeight[b.priority] || 0) - (priorityWeight[a.priority] || 0);
      } else if (this.sortBy === 'title-asc') {
        return a.title.localeCompare(b.title);
      } else if (this.sortBy === 'createdAt-desc') {
        return new Date(b.createdAt) - new Date(a.createdAt);
      }
      return 0;
    });

    return tasks;
  }

  renderTaskList() {
    const tasks = this.getFilteredTasks();

    if (tasks.length === 0) {
      this.taskList.innerHTML = '';
      this.emptyState.classList.remove('hidden');
      return;
    }

    this.emptyState.classList.add('hidden');

    const todayStr = new Date().toISOString().split('T')[0];

    let html = '';
    tasks.forEach(task => {
      const categoryObj = taskStore.categories.find(c => c.id === task.category) || { name: task.category, color: '#6366f1' };
      const isOverdue = task.dueDate && task.dueDate < todayStr && !task.completed;
      const isToday = task.dueDate === todayStr;

      let dateBadgeHTML = '';
      if (task.dueDate) {
        let dateText = task.dueDate;
        let badgeClass = '';
        if (isToday) {
          dateText = 'Today';
          badgeClass = 'badge-warning';
        } else if (isOverdue) {
          dateText = `Overdue (${task.dueDate})`;
          badgeClass = 'overdue';
        }
        dateBadgeHTML = `<span class="date-badge ${badgeClass}"><i data-lucide="calendar"></i> ${dateText}</span>`;
      }

      // Subtasks calculation
      const subtasks = task.subtasks || [];
      const subtasksDone = subtasks.filter(st => st.completed).length;
      const subtasksHTML = subtasks.length > 0 ? `
        <div class="subtasks-container">
          ${subtasks.map(st => `
            <label class="subtask-item ${st.completed ? 'completed' : ''}">
              <input type="checkbox" class="subtask-checkbox" data-task-id="${task.id}" data-subtask-id="${st.id}" ${st.completed ? 'checked' : ''} />
              <span>${st.title}</span>
            </label>
          `).join('')}
        </div>
      ` : '';

      html += `
        <div class="task-card ${task.completed ? 'completed' : ''}" data-task-id="${task.id}">
          <div class="task-main-row">
            <div class="task-checkbox-wrapper">
              <input type="checkbox" class="task-checkbox btn-toggle-complete" data-task-id="${task.id}" ${task.completed ? 'checked' : ''} />
              <i data-lucide="check" class="task-checkbox-icon"></i>
            </div>
            
            <div class="task-content">
              <div class="task-header-line">
                <span class="task-title">${this.escapeHTML(task.title)}</span>
                <div class="task-actions">
                  <button class="icon-btn btn-star ${task.starred ? 'starred' : ''}" data-task-id="${task.id}" title="Star task">
                    <i data-lucide="star"></i>
                  </button>
                  <button class="icon-btn btn-edit-task" data-task-id="${task.id}" title="Edit task">
                    <i data-lucide="pencil"></i>
                  </button>
                  <button class="icon-btn btn-delete-task" data-task-id="${task.id}" title="Delete task">
                    <i data-lucide="trash-2"></i>
                  </button>
                </div>
              </div>

              ${task.description ? `<p class="task-description">${this.escapeHTML(task.description)}</p>` : ''}

              <div class="task-meta-row">
                <span class="tag-badge" style="background-color: ${categoryObj.color}20; color: ${categoryObj.color}; border: 1px solid ${categoryObj.color}40;">
                  <span class="category-dot" style="background-color: ${categoryObj.color}"></span>
                  ${categoryObj.name}
                </span>

                <span class="priority-badge priority-${task.priority}">
                  ${task.priority}
                </span>

                ${dateBadgeHTML}

                ${subtasks.length > 0 ? `
                  <span class="subtask-progress-pill">
                    <i data-lucide="list-checks"></i> ${subtasksDone}/${subtasks.length}
                  </span>
                ` : ''}
              </div>

              ${subtasksHTML}
            </div>
          </div>
        </div>
      `;
    });

    this.taskList.innerHTML = html;

    // Attach Task Event Handlers
    this.taskList.querySelectorAll('.btn-toggle-complete').forEach(chk => {
      chk.addEventListener('change', (e) => {
        const taskId = chk.getAttribute('data-task-id');
        const isCompleted = chk.checked;
        taskStore.updateTask(taskId, { completed: isCompleted });

        if (isCompleted) {
          sounds.playDoneSound();
          confetti({
            particleCount: 50,
            spread: 60,
            origin: { y: 0.7 }
          });
          this.showToast('Task marked as complete! 🎉', 'success');
        } else {
          sounds.playUncheckSound();
        }

        this.render();
      });
    });

    this.taskList.querySelectorAll('.btn-star').forEach(btn => {
      btn.addEventListener('click', () => {
        const taskId = btn.getAttribute('data-task-id');
        const task = taskStore.tasks.find(t => t.id === taskId);
        if (task) {
          const newStarred = !task.starred;
          taskStore.updateTask(taskId, { starred: newStarred });
          if (newStarred) sounds.playStarSound();
          this.render();
        }
      });
    });

    this.taskList.querySelectorAll('.btn-edit-task').forEach(btn => {
      btn.addEventListener('click', () => {
        const taskId = btn.getAttribute('data-task-id');
        this.openTaskModal(taskId);
      });
    });

    this.taskList.querySelectorAll('.btn-delete-task').forEach(btn => {
      btn.addEventListener('click', () => {
        const taskId = btn.getAttribute('data-task-id');
        taskStore.deleteTask(taskId);
        sounds.playDeleteSound();
        this.showToast('Task deleted', 'info');
        this.render();
      });
    });

    // Subtask checkbox click handlers
    this.taskList.querySelectorAll('.subtask-checkbox').forEach(chk => {
      chk.addEventListener('change', (e) => {
        const taskId = chk.getAttribute('data-task-id');
        const subtaskId = chk.getAttribute('data-subtask-id');
        const task = taskStore.tasks.find(t => t.id === taskId);
        if (task && task.subtasks) {
          const subtask = task.subtasks.find(st => st.id === subtaskId);
          if (subtask) {
            subtask.completed = chk.checked;
            taskStore.updateTask(taskId, { subtasks: task.subtasks });
            if (subtask.completed) {
              sounds.playSubtaskSound();
            } else {
              sounds.playUncheckSound();
            }
            this.render();
          }
        }
      });
    });

    if (window.lucide) {
      window.lucide.createIcons();
    }
  }

  // --- TASK MODAL LOGIC ---

  openTaskModal(taskId = null) {
    this.editingTaskId = taskId;
    this.modalSubtasks = [];

    if (taskId) {
      const task = taskStore.tasks.find(t => t.id === taskId);
      if (!task) return;

      this.modalTitle.textContent = 'Edit Task';
      this.modalTaskId.value = task.id;
      this.modalInputTitle.value = task.title;
      this.modalInputDesc.value = task.description || '';
      this.modalSelectCategory.value = task.category;
      this.modalSelectPriority.value = task.priority;
      this.modalInputDate.value = task.dueDate || '';
      this.modalSubtasks = [...(task.subtasks || [])];
    } else {
      this.modalTitle.textContent = 'Create New Task';
      this.modalTaskId.value = '';
      this.modalInputTitle.value = '';
      this.modalInputDesc.value = '';
      this.modalInputDate.value = '';
      this.modalSelectPriority.value = 'medium';
    }

    this.renderModalSubtasks();
    this.taskModal.classList.remove('hidden');
    this.modalInputTitle.focus();
  }

  closeTaskModal() {
    this.taskModal.classList.add('hidden');
    this.editingTaskId = null;
    this.modalSubtasks = [];
  }

  addModalSubtask() {
    const title = this.modalSubtaskInput.value.trim();
    if (!title) return;

    this.modalSubtasks.push({
      id: 'st-' + Date.now(),
      title,
      completed: false
    });

    this.modalSubtaskInput.value = '';
    this.renderModalSubtasks();
  }

  renderModalSubtasks() {
    let html = '';
    this.modalSubtasks.forEach((st, index) => {
      html += `
        <li class="modal-subtask-item">
          <span>${this.escapeHTML(st.title)}</span>
          <button type="button" class="icon-btn small text-danger" data-sub-index="${index}">
            <i data-lucide="x"></i>
          </button>
        </li>
      `;
    });

    this.modalSubtasksList.innerHTML = html;
    this.modalSubtasksCount.textContent = `${this.modalSubtasks.length} item${this.modalSubtasks.length === 1 ? '' : 's'}`;

    this.modalSubtasksList.querySelectorAll('button[data-sub-index]').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.getAttribute('data-sub-index'));
        this.modalSubtasks.splice(idx, 1);
        this.renderModalSubtasks();
      });
    });

    if (window.lucide) window.lucide.createIcons();
  }

  saveTaskFromModal() {
    const title = this.modalInputTitle.value.trim();
    if (!title) return;

    const taskData = {
      title,
      description: this.modalInputDesc.value.trim(),
      category: this.modalSelectCategory.value,
      priority: this.modalSelectPriority.value,
      dueDate: this.modalInputDate.value,
      subtasks: this.modalSubtasks
    };

    if (this.editingTaskId) {
      taskStore.updateTask(this.editingTaskId, taskData);
      this.showToast('Task updated successfully', 'success');
    } else {
      taskStore.addTask(taskData);
      sounds.playStartSound();
      this.showToast('Task created successfully', 'success');
    }

    this.closeTaskModal();
    this.render();
  }

  // --- TOAST SYSTEM ---

  showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;

    let iconName = 'info';
    if (type === 'success') iconName = 'check-circle';
    else if (type === 'danger') iconName = 'alert-triangle';

    toast.innerHTML = `
      <i data-lucide="${iconName}"></i>
      <span>${message}</span>
    `;

    this.toastContainer.appendChild(toast);
    if (window.lucide) window.lucide.createIcons();

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(100%)';
      toast.style.transition = 'all 0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }, 3000);
  }

  escapeHTML(str) {
    if (!str) return '';
    return str.replace(/[&<>'"]/g, 
      tag => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        "'": '&#39;',
        '"': '&quot;'
      }[tag] || tag)
    );
  }
}
