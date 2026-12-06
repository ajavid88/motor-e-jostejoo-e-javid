/* ========== i18n ========== */
const translations = {
  fa: {
    logo: '🔍  جستجوگر جاوید',
    placeholder: 'جستجو کنید...',
    searchBtn: 'جستجو',
    tabGeneral: '🌐 وب',
    tabImages: '🖼️ تصویر',
    tabVideos: '🎬 ویدیو',
    tabNews: '📰 اخبار',
    labelLang: 'زبان نتایج:',
    labelTime: 'بازه زمانی:',
    allLangs: 'همه زبان‌ها',
    allTimes: 'همه زمان‌ها',
    day: '۲۴ ساعت گذشته',
    week: 'هفته گذشته',
    month: 'ماه گذشته',
    year: 'سال گذشته',
    searching: 'در حال جستجو...',
    noResults: 'نتیجه‌ای یافت نشد.',
    error: 'خطا در جستجو. لطفاً دوباره تلاش کنید.',
    prev: 'قبلی',
    next: 'بعدی',
  },
  en: {
    logo: '🔍 Javid Engine Search',
    placeholder: 'Search...',
    searchBtn: 'Search',
    tabGeneral: '🌐 Web',
    tabImages: '🖼️ Images',
    tabVideos: '🎬 Videos',
    tabNews: '📰 News',
    labelLang: 'Result language:',
    labelTime: 'Time range:',
    allLangs: 'All languages',
    allTimes: 'Any time',
    day: 'Past 24 hours',
    week: 'Past week',
    month: 'Past month',
    year: 'Past year',
    searching: 'Searching...',
    noResults: 'No results found.',
    error: 'Search failed. Please try again.',
    prev: 'Previous',
    next: 'Next',
  },
  ar: {
    logo: '🔍  محرك البحث جاوید',
    placeholder: 'ابحث...',
    searchBtn: 'بحث',
    tabGeneral: '🌐 الويب',
    tabImages: '🖼️ الصور',
    tabVideos: '🎬 الفيديو',
    tabNews: '📰 الأخبار',
    labelLang: 'لغة النتائج:',
    labelTime: 'النطاق الزمني:',
    allLangs: 'جميع اللغات',
    allTimes: 'أي وقت',
    day: 'آخر ٢٤ ساعة',
    week: 'الأسبوع الماضي',
    month: 'الشهر الماضي',
    year: 'السنة الماضية',
    searching: 'جارٍ البحث...',
    noResults: 'لم يتم العثور على نتائج.',
    error: 'فشل البحث. يرجى المحاولة مرة أخرى.',
    prev: 'السابق',
    next: 'التالي',
  },
};

let currentUiLang = localStorage.getItem('uiLang') || 'fa';

function t(key) {
  return (translations[currentUiLang] && translations[currentUiLang][key]) || translations.en[key] || key;
}

function applyTranslations() {
  document.documentElement.lang = currentUiLang;
  document.documentElement.dir = currentUiLang === 'en' ? 'ltr' : 'rtl';

  document.getElementById('logo').textContent = t('logo');
  document.getElementById('searchInput').placeholder = t('placeholder');
  document.getElementById('searchBtn').textContent = t('searchBtn');

  document.getElementById('tab-general').textContent = t('tabGeneral');
  document.getElementById('tab-images').textContent = t('tabImages');
  document.getElementById('tab-videos').textContent = t('tabVideos');
  document.getElementById('tab-news').textContent = t('tabNews');

  document.getElementById('labelLang').textContent = t('labelLang');
  document.getElementById('labelTime').textContent = t('labelTime');

  // گزینه‌های select زبان
  const langSelect = document.getElementById('filterLang');
  const langValues = ['all', 'fa', 'en', 'ar', 'de', 'fr', 'es', 'ru', 'zh'];
  const langNames = {
    all: t('allLangs'),
    fa: 'فارسی',
    en: 'English',
    ar: 'العربية',
    de: 'Deutsch',
    fr: 'Français',
    es: 'Español',
    ru: 'Русский',
    zh: '中文',
  };
  langSelect.innerHTML = langValues.map((v) => `<option value="${v}">${langNames[v]}</option>`).join('');

  // گزینه‌های select زمان
  const timeSelect = document.getElementById('filterTime');
  const timeValues = ['', 'day', 'week', 'month', 'year'];
  const timeNames = {
    '': t('allTimes'),
    day: t('day'),
    week: t('week'),
    month: t('month'),
    year: t('year'),
  };
  timeSelect.innerHTML = timeValues.map((v) => `<option value="${v}">${timeNames[v]}</option>`).join('');

  // دکمه‌های صفحه‌بندی
  document.getElementById('pagination').querySelectorAll('.page-btn').forEach((btn) => {
    if (btn.textContent.includes('قبلی') || btn.textContent.includes('Previous') || btn.textContent.includes('السابق')) {
      btn.textContent = t('prev');
    } else if (btn.textContent.includes('بعدی') || btn.textContent.includes('Next') || btn.textContent.includes('التالي')) {
      btn.textContent = t('next');
    }
  });
}

/* ========== State ========== */
let currentCategory = 'general';
let currentQuery = '';
let currentPage = 1;
let currentLangFilter = 'all';
let currentTimeFilter = '';

/* ========== DOM ========== */
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const resultsEl = document.getElementById('results');
const statusEl = document.getElementById('status');
const paginationEl = document.getElementById('pagination');
const tabs = document.querySelectorAll('.tab');
const filterLang = document.getElementById('filterLang');
const filterTime = document.getElementById('filterTime');
const uiLangSelect = document.getElementById('uiLangSelect');

/* ========== Tab handling ========== */
tabs.forEach((tab) => {
  tab.addEventListener('click', () => {
    tabs.forEach((t) => t.classList.remove('active'));
    tab.classList.add('active');
    currentCategory = tab.dataset.category;
    if (currentQuery) {
      currentPage = 1;
      performSearch();
    }
  });
});

/* ========== Filters ========== */
filterLang.addEventListener('change', () => {
  currentLangFilter = filterLang.value;
  if (currentQuery) {
    currentPage = 1;
    performSearch();
  }
});

filterTime.addEventListener('change', () => {
  currentTimeFilter = filterTime.value;
  if (currentQuery) {
    currentPage = 1;
    performSearch();
  }
});

/* ========== UI Language ========== */
uiLangSelect.addEventListener('change', () => {
  currentUiLang = uiLangSelect.value;
  localStorage.setItem('uiLang', currentUiLang);
  applyTranslations();
});

/* ========== Search ========== */
searchBtn.addEventListener('click', () => {
  const q = searchInput.value.trim();
  if (!q) return;
  currentQuery = q;
  currentPage = 1;
  performSearch();
});

searchInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    const q = searchInput.value.trim();
    if (!q) return;
    currentQuery = q;
    currentPage = 1;
    performSearch();
  }
});

async function performSearch() {
  statusEl.textContent = t('searching');
  resultsEl.innerHTML = '';
  paginationEl.innerHTML = '';

  const params = new URLSearchParams({
    q: currentQuery,
    category: currentCategory,
    language: currentLangFilter,
    timeRange: currentTimeFilter,
    page: String(currentPage),
  });

  try {
    const res = await fetch(`/api/search?${params.toString()}`);
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    const data = await res.json();

    statusEl.textContent = `${data.number_of_results} ${data.number_of_results === 1 ? 'result' : 'results'}`;

    if (!data.results || data.results.length === 0) {
      statusEl.textContent = '';
      resultsEl.innerHTML = `<div class="empty">${t('noResults')}</div>`;
      return;
    }

    renderResults(data.results, currentCategory);
    renderPagination(data.results.length, data.number_of_results);
  } catch (err) {
    console.error(err);
    statusEl.textContent = '';
    resultsEl.innerHTML = `<div class="empty">${t('error')}</div>`;
  }
}

/* ========== Rendering ========== */
function renderResults(results, category) {
  if (category === 'images') {
    resultsEl.className = 'results images-grid';
    resultsEl.innerHTML = results
      .map((r) => {
        const imgSrc = r.img_src || r.thumbnail || r.url;
        return `
          <a class="image-card" href="${r.url}" target="_blank" rel="noopener">
            <img src="${imgSrc}" alt="${escapeHtml(r.title || '')}" loading="lazy" onerror="this.style.display='none'">
            <div class="img-title">${escapeHtml(r.title || '')}</div>
          </a>
        `;
      })
      .join('');
    return;
  }

  if (category === 'videos') {
    resultsEl.className = 'results';
    resultsEl.innerHTML = results
      .map((r) => {
        const thumb = r.thumbnail || r.img_src || '';
        return `
          <div class="video-card">
            ${thumb ? `<img class="video-thumb" src="${thumb}" alt="" loading="lazy" onerror="this.style.display='none'">` : ''}
            <div class="video-info">
              <a href="${r.url}" target="_blank" rel="noopener">${escapeHtml(r.title || '')}</a>
              <div class="video-desc">${escapeHtml(r.content || r. snippet || '')}</div>
            </div>
          </div>
        `;
      })
      .join('');
    return;
  }

  // general / news
  resultsEl.className = 'results';
  resultsEl.innerHTML = results
    .map(
      (r) => `
      <div class="result-item">
        <a href="${r.url}" target="_blank" rel="noopener">${escapeHtml(r.title || r.url)}</a>
        <div class="result-url">${escapeHtml(prettyUrl(r.url))}</div>
        <div class="result-snippet">${escapeHtml(r.content || r.snippet || '')}</div>
      </div>
    `
    )
    .join('');
}

function renderPagination(shown, total) {
  paginationEl.innerHTML = '';
  const hasPrev = currentPage > 1;
  const hasNext = shown >= 10; // فرض می‌کنیم هر صفحه ۱۰ نتیجه دارد

  if (!hasPrev && !hasNext) return;

  if (hasPrev) {
    const prev = document.createElement('button');
    prev.className = 'page-btn';
    prev.textContent = t('prev');
    prev.addEventListener('click', () => {
      currentPage--;
      performSearch();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    paginationEl.appendChild(prev);
  }

  if (hasNext) {
    const next = document.createElement('button');
    next.className = 'page-btn';
    next.textContent = t('next');
    next.addEventListener('click', () => {
      currentPage++;
      performSearch();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    paginationEl.appendChild(next);
  }
}

/* ========== Helpers ========== */
function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function prettyUrl(url) {
  if (!url) return '';
  try {
    const u = new URL(url);
    return u.hostname + u.pathname;
  } catch {
    return url;
  }
}

/* ========== Init ========== */
applyTranslations();
uiLangSelect.value = currentUiLang;
searchInput.focus();