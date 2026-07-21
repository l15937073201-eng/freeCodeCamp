import "./index.css";

/**
 * Todo List 应用
 * - 任务创建与删除
 * - 状态标记（复选框 + 删除线）
 * - 多维度视图筛选
 * - 实时计数器
 * - localStorage 持久化
 */

type Todo = {
  id: string;
  text: string;
  completed: boolean;
};

type Filter = "all" | "active" | "completed";

const STORAGE_KEY = "todo-list-items";
const FILTER_STORAGE_KEY = "todo-list-filter";

// 状态
const state: {
  todos: Todo[];
  filter: Filter;
} = {
  todos: [],
  filter: "all",
};

// DOM 引用
const input = document.querySelector<HTMLInputElement>("#todo-input");
const addBtn = document.querySelector<HTMLButtonElement>("#add-btn");
const list = document.querySelector<HTMLUListElement>("#todo-list");
const emptyState = document.querySelector<HTMLDivElement>("#empty-state");
const filterBtns = document.querySelectorAll<HTMLButtonElement>(".filter-btn");
const countAll = document.querySelector<HTMLStrongElement>("#count-all");
const countActive =
  document.querySelector<HTMLStrongElement>("#count-active");
const countCompleted =
  document.querySelector<HTMLStrongElement>("#count-completed");

if (!input || !addBtn || !list || !emptyState) {
  throw new Error("Todo 应用缺少必要的 DOM 元素。");
}

// ========== 持久化 ==========

function loadTodos(): Todo[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is Todo =>
          typeof item === "object" &&
          item !== null &&
          typeof item.id === "string" &&
          typeof item.text === "string" &&
          typeof item.completed === "boolean",
      )
      .map((item) => ({
        id: item.id,
        text: item.text,
        completed: item.completed,
      }));
  } catch {
    return [];
  }
}

function saveTodos(): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.todos));
  } catch {
    // 忽略存储失败（例如隐私模式）
  }
}

function loadFilter(): Filter {
  const saved = localStorage.getItem(FILTER_STORAGE_KEY);
  if (saved === "all" || saved === "active" || saved === "completed") {
    return saved;
  }
  return "all";
}

function saveFilter(): void {
  try {
    localStorage.setItem(FILTER_STORAGE_KEY, state.filter);
  } catch {
    // 忽略存储失败
  }
}

// ========== 工具函数 ==========

function generateId(): string {
  // 兼容不支持 crypto.randomUUID 的环境
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function escapeText(value: string): string {
  // 使用临时元素做转义，避免 innerHTML 注入
  const tmp = document.createElement("span");
  tmp.textContent = value;
  return tmp.innerHTML;
}

// ========== 渲染 ==========

function render(): void {
  // 1. 更新计数器
  const total = state.todos.length;
  const active = state.todos.filter((t) => !t.completed).length;
  const completed = total - active;

  if (countAll) countAll.textContent = String(total);
  if (countActive) countActive.textContent = String(active);
  if (countCompleted) countCompleted.textContent = String(completed);

  // 2. 筛选
  const visible = state.todos.filter((todo) => {
    if (state.filter === "active") return !todo.completed;
    if (state.filter === "completed") return todo.completed;
    return true;
  });

  // 3. 渲染列表
  if (visible.length === 0) {
    list.innerHTML = "";
    emptyState.hidden = false;
    // 根据筛选状态给出不同提示
    const p = emptyState.querySelector("p");
    const second = emptyState.querySelectorAll("p")[1];
    if (total === 0) {
      if (p) p.textContent = "暂无任务";
      if (second) second.textContent = "在上方输入框添加你的第一条待办吧 📝";
    } else if (state.filter === "active") {
      if (p) p.textContent = "没有进行中的任务";
      if (second) second.textContent = "所有任务都已完成，太棒了 🎉";
    } else if (state.filter === "completed") {
      if (p) p.textContent = "没有已完成的任务";
      if (second) second.textContent = "继续加油，完成一项任务试试看 💪";
    }
  } else {
    emptyState.hidden = true;
    list.innerHTML = visible
      .map((todo) => renderTodoItem(todo))
      .join("");
  }

  // 4. 更新筛选按钮样式
  filterBtns.forEach((btn) => {
    const isActive = btn.dataset.filter === state.filter;
    if (isActive) {
      btn.classList.add("bg-primary", "text-primary-fg", "border-primary");
      btn.classList.remove("hover:bg-surface-alt");
    } else {
      btn.classList.remove("bg-primary", "text-primary-fg", "border-primary");
    }
  });
}

function renderTodoItem(todo: Todo): string {
  const checkedAttr = todo.completed ? "checked" : "";
  const textClasses = todo.completed
    ? "line-through text-muted"
    : "text-ink";
  const statusLabel = todo.completed ? "已完成" : "活跃";
  return `
    <li class="group flex items-center gap-3 px-4 py-3 transition hover:bg-surface-alt" data-id="${todo.id}">
      <label class="flex cursor-pointer items-center">
        <input
          type="checkbox"
          class="todo-checkbox h-5 w-5 cursor-pointer rounded border-line text-primary focus:ring-2 focus:ring-primary/30"
          ${checkedAttr}
          aria-label="标记为${statusLabel}"
        />
      </label>
      <span class="flex-1 text-base ${textClasses} break-words">
        ${escapeText(todo.text)}
      </span>
      <button
        type="button"
        class="todo-delete rounded px-2 py-1 text-sm text-muted transition hover:bg-danger/10 hover:text-danger"
        aria-label="删除任务"
      >
        删除
      </button>
    </li>
  `;
}

// ========== 事件处理 ==========

function addTodo(): void {
  if (!input) return;
  const text = input.value.trim();
  if (!text) return;

  const newTodo: Todo = {
    id: generateId(),
    text,
    completed: false,
  };
  state.todos.unshift(newTodo);
  input.value = "";
  saveTodos();
  render();
  input.focus();
}

function toggleTodo(id: string): void {
  const todo = state.todos.find((t) => t.id === id);
  if (!todo) return;
  todo.completed = !todo.completed;
  saveTodos();
  render();
}

function deleteTodo(id: string): void {
  const index = state.todos.findIndex((t) => t.id === id);
  if (index === -1) return;
  state.todos.splice(index, 1);
  saveTodos();
  render();
}

function setFilter(filter: Filter): void {
  if (state.filter === filter) return;
  state.filter = filter;
  saveFilter();
  render();
}

// ========== 事件绑定 ==========

if (addBtn) {
  addBtn.addEventListener("click", addTodo);
}

if (input) {
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      addTodo();
    }
  });
}

if (list) {
  // 使用 click 处理删除按钮；使用 change 处理 checkbox，
  // 避免 click + change 双重触发导致状态被切换两次。
  list.addEventListener("click", (e) => {
    const target = e.target as HTMLElement;
    if (target.classList.contains("todo-delete")) {
      const li = target.closest<HTMLLIElement>("li[data-id]");
      if (!li) return;
      const id = li.dataset.id;
      if (!id) return;
      deleteTodo(id);
    }
  });

  list.addEventListener("change", (e) => {
    const target = e.target as HTMLInputElement;
    if (!target.classList.contains("todo-checkbox")) return;
    const li = target.closest<HTMLLIElement>("li[data-id]");
    if (!li) return;
    const id = li.dataset.id;
    if (!id) return;
    toggleTodo(id);
  });
}

filterBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    const filter = btn.dataset.filter;
    if (filter === "all" || filter === "active" || filter === "completed") {
      setFilter(filter);
    }
  });
});

// ========== 初始化 ==========

state.todos = loadTodos();
state.filter = loadFilter();
render();
input.focus();
