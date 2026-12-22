const initialProjects = [
  {
    title: 'Кабинет', type: '3D', tool: 'Blender', year: 2026,
    cover: 'assets/images/room.webp', subtitle: '3D-модель в Blender',
    description: 'Изометрическая модель рабочего места. В Blender я собрал мебель и технику, настроил материалы и освещение.'
  },
  {
    title: 'Склад', type: 'Учёт', tool: 'Python', year: 2026, active: true,
    cover: 'assets/images/stock.webp', subtitle: 'Учёт техники на Python',
    description: 'Программа для учёта техники в учебном кабинете. Показывает остатки, отмечает выдачу оборудования и подсказывает, что пора заказать.'
  },
  {
    title: 'Бот для пар', type: 'Боты', tool: 'aiogram', year: 2026,
    cover: 'assets/images/bot.webp', subtitle: 'Расписание в Telegram',
    description: 'Бот показывает расписание группы на сегодня, завтра или всю неделю. Для каждой пары указаны время и аудитория.'
  },
  { title: 'Продажи', type: 'Аналитика', tool: 'Power BI', year: 2025, active: true },
  { title: 'Библиотека', type: 'База данных', tool: 'MySQL', year: 2025 },
  { title: 'Кофейня', type: 'Сайт', tool: 'JavaScript', year: 2025 },
  { title: 'Сеть офиса', type: 'Сети', tool: 'Cisco PT', year: 2024 },
  { title: 'Лабиринт', type: 'Игра', tool: 'Pygame', year: 2024 }
];

const storageKey = 'daniel-portfolio-projects';
const themeKey = 'daniel-portfolio-theme';
const themeToggle = document.querySelector('.theme-toggle');
const themeIcon = themeToggle.querySelector('.theme-icon');
const gallery = document.querySelector('.gallery');
const archive = document.querySelector('tbody');
const notice = document.querySelector('#notice');
const filters = document.querySelector('.filters');
const sort = document.querySelector('#sort');
const viewer = document.querySelector('#viewer');
const editor = document.querySelector('#editor');
const confirmation = document.querySelector('#confirm');
const projectForm = document.querySelector('#project-form');
const feedback = document.querySelector('#feedback');
const menu = document.querySelector('.menu');
const nav = document.querySelector('.nav');

let projects = initialProjects;
let category = 'Все';
let newestFirst = true;
let pendingDelete;

function applyTheme(isDark) {
  document.documentElement.classList.toggle('dark', isDark);
  themeToggle.setAttribute('aria-pressed', isDark);
  themeIcon.textContent = isDark ? '☀' : '☾';
}

try {
  applyTheme(localStorage.getItem(themeKey) === 'dark');
} catch {
  applyTheme(false);
}

themeToggle.addEventListener('click', () => {
  const isDark = !document.documentElement.classList.contains('dark');
  applyTheme(isDark);
  try {
    localStorage.setItem(themeKey, isDark ? 'dark' : 'light');
  } catch {
    // Тема применена на странице даже при недоступном хранилище.
  }
});

try {
  const saved = JSON.parse(localStorage.getItem(storageKey));
  if (Array.isArray(saved)) projects = saved;
} catch {
  notice.textContent = 'Не удалось прочитать сохранённые работы.';
}

function saveProjects(next, message = notice) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(next));
  } catch {
    message.textContent = 'Не удалось сохранить изменения. Проверьте доступ к хранилищу или выберите обложку меньшего размера.';
    return false;
  }
  projects = next;
  notice.textContent = '';
  return true;
}

function element(tag, text) {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}

function showProject(project) {
  viewer.querySelector('h2').textContent = project.title;
  const image = viewer.querySelector('img');
  image.src = project.cover;
  image.alt = 'Обложка проекта «' + project.title + '»';
  const tools = project.tool === 'Python' ? 'Python, SQLite' : project.tool;
  viewer.querySelector('h3').textContent = [project.type, tools, project.year].join(' / ');
  viewer.querySelector('p').textContent = project.description;
  viewer.showModal();
}

function renderGallery() {
  gallery.replaceChildren();
  for (const project of projects) {
    if (!project.cover || (category !== 'Все' && category !== project.type)) continue;

    const card = document.createElement('article');
    card.classList.add('card');
    const image = document.createElement('img');
    image.classList.add('cover');
    image.loading = 'lazy';
    image.src = project.cover;
    image.alt = 'Обложка проекта «' + project.title + '»';

    const heading = document.createElement('h3');
    const open = element('button', project.title);
    open.addEventListener('click', () => showProject(project));
    heading.append(open);

    const remove = element('button', 'Удалить');
    remove.classList.add('remove');
    remove.setAttribute('aria-label', 'Удалить проект «' + project.title + '»');
    remove.addEventListener('click', () => {
      pendingDelete = { project, card };
      confirmation.querySelector('h2').textContent = 'Удалить «' + project.title + '»?';
      confirmation.showModal();
    });

    card.append(image, heading, element('p', project.subtitle), remove);
    gallery.append(card);
  }
  if (!gallery.children.length) gallery.append(element('p', 'Работ пока нет.'));
}

function filterBy(button) {
  category = button.textContent;
  for (const item of filters.children) {
    item.setAttribute('aria-pressed', item === button);
  }
  renderGallery();
}

filters.addEventListener('click', event => {
  if (event.target.matches('button')) filterBy(event.target);
});

function setStatus(button, project) {
  button.textContent = project.active ? 'В работе' : 'Готово';
  button.classList.toggle('progress', Boolean(project.active));
  button.title = 'Изменить статус проекта «' + project.title + '»';
}

function renderArchive() {
  archive.replaceChildren();
  const sorted = [...projects].sort((a, b) => newestFirst ? b.year - a.year : a.year - b.year);
  for (const project of sorted) {
    const row = document.createElement('tr');
    const title = element('th', project.title);
    title.scope = 'row';
    const type = project.type === 'Боты' ? 'Бот' : project.type;
    const cell = document.createElement('td');
    const status = document.createElement('button');
    status.classList.add('status');
    setStatus(status, project);
    status.addEventListener('click', () => {
      project.active = !project.active;
      if (!saveProjects(projects)) project.active = !project.active;
      setStatus(status, project);
    });
    cell.append(status);
    row.append(title, element('td', type), element('td', project.tool), element('td', project.year), cell);
    archive.append(row);
  }
  document.querySelector('#total').textContent = projects.length;
}

sort.addEventListener('click', () => {
  newestFirst = !newestFirst;
  sort.textContent = newestFirst ? 'Год ↓' : 'Год ↑';
  sort.parentElement.setAttribute('aria-sort', newestFirst ? 'descending' : 'ascending');
  renderArchive();
});

document.querySelector('#cancel').addEventListener('click', () => confirmation.close());
document.querySelector('#delete').addEventListener('click', () => {
  confirmation.close();
  const next = projects.filter(project => project !== pendingDelete.project);
  if (!saveProjects(next)) return;
  pendingDelete.card.remove();
  pendingDelete = null;
  if (!gallery.children.length) renderGallery();
  renderArchive();
});

const cover = projectForm.elements.cover;
const projectMessage = projectForm.querySelector('.message');
const addButton = projectForm.querySelector('[type="submit"]');

document.querySelector('#add').addEventListener('click', () => {
  projectForm.reset();
  projectMessage.textContent = '';
  editor.showModal();
});

cover.addEventListener('change', () => {
  projectMessage.textContent = cover.files[0]?.name || '';
  projectMessage.classList.add('success');
});

projectForm.addEventListener('submit', async event => {
  event.preventDefault();
  const fields = projectForm.elements;
  const type = fields.category.value;
  const description = fields.description.value.trim();
  const file = cover.files[0];
  projectMessage.classList.remove('success');
  if (!description) {
    projectMessage.textContent = 'Введите описание работы.';
    return;
  }
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
    projectMessage.textContent = 'Выберите изображение JPG, PNG или WebP.';
    return;
  }

  // Уменьшаем обложку, чтобы фотография с телефона помещалась в localStorage.
  addButton.disabled = true;
  try {
    const photo = await createImageBitmap(file);
    const canvas = document.createElement('canvas');
    const scale = Math.min(1, 900 / Math.max(photo.width, photo.height));
    canvas.width = Math.max(1, Math.round(photo.width * scale));
    canvas.height = Math.max(1, Math.round(photo.height * scale));
    canvas.getContext('2d').drawImage(photo, 0, 0, canvas.width, canvas.height);
    photo.close();
    if (!editor.open) return;
    const project = {
      title: fields.title.value.trim(),
      type,
      tool: { '3D': 'Blender', 'Учёт': 'Python', 'Боты': 'aiogram' }[type],
      year: new Date().getFullYear(),
      subtitle: type === '3D' ? '3D-моделирование' : type,
      description,
      cover: canvas.toDataURL('image/webp', 0.85)
    };
    if (!saveProjects([project, ...projects], projectMessage)) return;
    editor.close();
    filterBy(filters.firstElementChild);
    renderArchive();
  } catch {
    projectMessage.textContent = 'Не удалось открыть изображение. Выберите другой файл.';
  } finally {
    addButton.disabled = false;
  }
});

for (const dialog of document.querySelectorAll('dialog')) {
  for (const button of dialog.querySelectorAll('.close, .close-view')) {
    button.addEventListener('click', () => dialog.close());
  }
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) dialog.close();
  });
}

function toggleMenu(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', open);
}
menu.addEventListener('click', () => toggleMenu(!nav.classList.contains('open')));
nav.addEventListener('click', () => toggleMenu(false));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    toggleMenu(false);
    menu.focus();
  }
});

const submit = feedback.querySelector('[type="submit"]');
const result = feedback.querySelector('.message');
const contact = feedback.elements;

function checkForm() {
  const filled = contact.name.value.trim() && contact.email.value.trim() &&
    contact.type.value && contact.budget.value && contact.details.value.trim() && contact.consent.checked;
  submit.disabled = !filled;
  result.textContent = '';
  result.classList.remove('success');
  if (contact.name.value && contact.name.value.trim().length < 2) {
    result.textContent = 'Введите имя из двух или более символов.';
  } else if (contact.email.value && !contact.email.validity.valid) {
    result.textContent = 'Проверьте почту, например name@example.com.';
  } else if (contact.budget.value && !contact.budget.validity.valid) {
    result.textContent = 'Укажите целую сумму от 1 000 до 5 000 000 ₽.';
  }
  return filled && feedback.checkValidity() && !result.textContent;
}

feedback.addEventListener('input', checkForm);
feedback.addEventListener('submit', event => {
  event.preventDefault();
  if (!checkForm()) {
    if (!result.textContent) result.textContent = 'Заполните все поля и подтвердите согласие.';
    return;
  }
  feedback.reset();
  submit.disabled = true;
  result.classList.add('success');
  result.textContent = 'Данные успешно проверены. Отправка почты в учебной версии отключена.';
});

renderGallery();
renderArchive();
checkForm();
