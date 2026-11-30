/**
 * Daru-l-Amni Institute - Study Materials & Tutor Upload Module
 * Manages student download catalog and instructor uploads
 */

export const MaterialsManager = {
  materials: [],
  activeCategory: 'all',
  searchQuery: '',

  async init() {
    this.bindEvents();
    await this.fetchMaterials();
  },

  bindEvents() {
    // Search input
    const searchInput = document.getElementById('materials-search');
    searchInput?.addEventListener('input', (e) => {
      this.searchQuery = e.target.value.toLowerCase().trim();
      this.render();
    });

    // Category filter tabs
    const categoryBtns = document.querySelectorAll('.material-category-btn');
    categoryBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        categoryBtns.forEach(b => {
          b.classList.remove('bg-brand-emerald', 'text-white', 'shadow-sm');
          b.classList.add('bg-white', 'text-emerald-950', 'hover:bg-emerald-50');
        });
        btn.classList.add('bg-brand-emerald', 'text-white', 'shadow-sm');
        btn.classList.remove('bg-white', 'text-emerald-950', 'hover:bg-emerald-50');

        this.activeCategory = btn.getAttribute('data-cat') || 'all';
        this.render();
      });
    });

    // Tutor Upload Modal triggers
    const openUploadBtn = document.getElementById('open-tutor-upload-modal-btn');
    const uploadModal = document.getElementById('tutor-upload-modal');
    const closeUploadBtns = uploadModal?.querySelectorAll('[data-close-upload-modal]');
    const uploadForm = document.getElementById('tutor-upload-form');
    const fileInput = document.getElementById('material-file-input');
    const fileDropArea = document.getElementById('material-drop-area');
    const selectedFileNotice = document.getElementById('selected-file-notice');

    openUploadBtn?.addEventListener('click', () => {
      uploadModal?.classList.remove('hidden');
      document.body.style.overflow = 'hidden';
    });

    closeUploadBtns?.forEach(btn => {
      btn.addEventListener('click', () => {
        uploadModal?.classList.add('hidden');
        document.body.style.overflow = '';
      });
    });

    uploadModal?.addEventListener('click', (e) => {
      if (e.target === uploadModal) {
        uploadModal.classList.add('hidden');
        document.body.style.overflow = '';
      }
    });

    // Drag and drop UI helper
    fileDropArea?.addEventListener('dragover', (e) => {
      e.preventDefault();
      fileDropArea.classList.add('border-brand-gold', 'bg-amber-50/50');
    });

    fileDropArea?.addEventListener('dragleave', () => {
      fileDropArea.classList.remove('border-brand-gold', 'bg-amber-50/50');
    });

    fileDropArea?.addEventListener('drop', (e) => {
      e.preventDefault();
      fileDropArea.classList.remove('border-brand-gold', 'bg-amber-50/50');
      if (e.dataTransfer.files.length) {
        fileInput.files = e.dataTransfer.files;
        this.updateFileNotice(fileInput.files[0]);
      }
    });

    fileInput?.addEventListener('change', () => {
      if (fileInput.files.length) {
        this.updateFileNotice(fileInput.files[0]);
      }
    });

    // Handle upload submission
    uploadForm?.addEventListener('submit', (e) => this.handleUploadSubmit(e));
  },

  updateFileNotice(file) {
    const notice = document.getElementById('selected-file-notice');
    if (!notice || !file) return;
    const sizeKb = (file.size / 1024).toFixed(1);
    notice.classList.remove('hidden');
    notice.innerHTML = `
      <div class="flex items-center justify-between p-2.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-950 font-medium">
        <div class="flex items-center gap-2 overflow-hidden">
          <svg class="w-4 h-4 text-emerald-700 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
          <span class="truncate font-semibold">${file.name}</span>
          <span class="text-gray-500 text-[11px]">(${sizeKb} KB)</span>
        </div>
        <span class="text-emerald-700 font-bold text-[10px] uppercase tracking-wider bg-emerald-100 px-2 py-0.5 rounded">Ready</span>
      </div>
    `;
  },

  async fetchMaterials() {
    const container = document.getElementById('materials-grid-container');
    try {
      const res = await fetch('/api/materials');
      if (res.ok) {
        this.materials = await res.json();
      } else {
        // Fallback to static JSON file if API had an issue
        const staticRes = await fetch('/assets/data/materials.json');
        this.materials = await staticRes.json();
      }
    } catch (err) {
      console.warn("Could not load /api/materials, falling back to static json", err);
      try {
        const staticRes = await fetch('/assets/data/materials.json');
        this.materials = await staticRes.json();
      } catch (e) {
        this.materials = [];
      }
    }
    this.render();
  },

  render() {
    const container = document.getElementById('materials-grid-container');
    const countEl = document.getElementById('materials-total-count');
    if (!container) return;

    let filtered = this.materials;

    // Filter by Category
    if (this.activeCategory !== 'all') {
      filtered = filtered.filter(m => m.category === this.activeCategory);
    }

    // Filter by Search Query
    if (this.searchQuery) {
      filtered = filtered.filter(m => {
        return (
          m.title.toLowerCase().includes(this.searchQuery) ||
          (m.titleAr && m.titleAr.includes(this.searchQuery)) ||
          m.categoryLabel.toLowerCase().includes(this.searchQuery) ||
          m.description.toLowerCase().includes(this.searchQuery) ||
          m.uploadedBy.toLowerCase().includes(this.searchQuery)
        );
      });
    }

    if (countEl) {
      countEl.textContent = `${filtered.length} Resource${filtered.length === 1 ? '' : 's'}`;
    }

    if (filtered.length === 0) {
      container.innerHTML = `
        <div class="col-span-full py-16 text-center bg-white rounded-3xl border border-gray-100 p-8">
          <div class="w-16 h-16 rounded-full bg-emerald-50 text-brand-emerald flex items-center justify-center mx-auto mb-4">
            <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"></path></svg>
          </div>
          <h4 class="text-base font-bold text-brand-emerald mb-1">No Study Materials Found</h4>
          <p class="text-xs text-brand-charcoal/70 max-w-sm mx-auto mb-4">
            Try adjusting your search query or switching categories. Tutors can also upload new worksheets.
          </p>
          <button type="button" onclick="document.getElementById('open-tutor-upload-modal-btn')?.click()"
                  class="px-4 py-2 bg-brand-emerald text-white text-xs font-bold rounded-xl hover:bg-brand-emerald-dark transition">
            + Upload New Material as Tutor
          </button>
        </div>
      `;
      return;
    }

    container.innerHTML = filtered.map(item => this.createMaterialCard(item)).join('');

    // Attach download listeners to track counts
    container.querySelectorAll('.download-material-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = btn.getAttribute('data-id');
        this.trackDownload(id);
      });
    });
  },

  createMaterialCard(item) {
    const categoryColors = {
      qaida: 'bg-emerald-50 text-emerald-900 border-emerald-200',
      tajweed: 'bg-amber-50 text-amber-900 border-amber-200',
      hifz: 'bg-teal-50 text-teal-900 border-teal-200',
      islamic_studies: 'bg-blue-50 text-blue-900 border-blue-200',
      arabic: 'bg-purple-50 text-purple-900 border-purple-200'
    };
    const badgeColor = categoryColors[item.category] || 'bg-gray-50 text-gray-800 border-gray-200';

    return `
      <div class="bg-white rounded-3xl p-6 border border-emerald-900/10 shadow-sm card-hover-effect flex flex-col justify-between">
        <div>
          <!-- Header Strip: Category & File Badge -->
          <div class="flex items-center justify-between gap-2 mb-3">
            <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${badgeColor}">
              ${item.categoryLabel}
            </span>
            <span class="inline-flex items-center gap-1 text-[11px] font-semibold text-gray-500">
              <svg class="w-3.5 h-3.5 text-brand-gold" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M9 19l3 3m0 0l3-3m-3 3V10"></path></svg>
              <span>${item.downloads || 0} downloads</span>
            </span>
          </div>

          <!-- Arabic Title (if provided) -->
          ${item.titleAr ? `
            <div class="font-arabic text-right text-sm text-brand-gold-dark font-bold mb-1 leading-snug" dir="rtl" lang="ar">
              ${item.titleAr}
            </div>
          ` : ''}

          <!-- English Title -->
          <h4 class="font-bold text-base text-brand-emerald mb-2 leading-snug">
            ${item.title}
          </h4>

          <!-- Description -->
          <p class="text-xs text-brand-charcoal/80 mb-4 leading-relaxed line-clamp-3">
            ${item.description}
          </p>
        </div>

        <!-- Meta Footer & Action -->
        <div class="pt-4 border-t border-gray-100 space-y-3">
          <div class="flex items-center justify-between text-[11px] text-gray-500">
            <span class="flex items-center gap-1">
              <svg class="w-3.5 h-3.5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path></svg>
              <strong class="font-medium text-emerald-950">${item.uploadedBy || 'Instructor'}</strong>
            </span>
            <span class="font-mono bg-gray-100 px-2 py-0.5 rounded text-[10px] text-gray-700">
              ${item.fileSize || 'PDF'}
            </span>
          </div>

          <a href="${item.fileUrl}" download="${item.fileName || 'study-material'}" data-id="${item.id}"
             class="download-material-btn w-full py-2.5 px-4 bg-brand-emerald hover:bg-brand-emerald-dark text-white text-xs font-bold rounded-xl transition flex items-center justify-center gap-2 shadow-sm">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
            <span>Download Study Guide</span>
          </a>
        </div>
      </div>
    `;
  },

  async trackDownload(materialId) {
    if (!materialId) return;
    try {
      await fetch('/api/materials/download', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: materialId })
      });
      // Increment locally
      const found = this.materials.find(m => m.id === materialId);
      if (found) {
        found.downloads = (found.downloads || 0) + 1;
        this.render();
      }
    } catch (e) {
      // Non-critical tracking error
    }
  },

  async handleUploadSubmit(e) {
    e.preventDefault();
    const titleInput = document.getElementById('upload-material-title');
    const titleArInput = document.getElementById('upload-material-title-ar');
    const categorySelect = document.getElementById('upload-material-category');
    const tutorNameInput = document.getElementById('upload-tutor-name');
    const descInput = document.getElementById('upload-material-desc');
    const fileInput = document.getElementById('material-file-input');
    const submitBtn = document.getElementById('tutor-upload-submit-btn');

    if (!titleInput?.value.trim() || !fileInput?.files?.length) {
      alert("Please enter a document title and select a file to upload.");
      return;
    }

    const file = fileInput.files[0];
    const categoryMap = {
      qaida: 'Noorani Qaida',
      tajweed: 'Tajweed',
      hifz: 'Hifz & Revision',
      islamic_studies: 'Islamic Studies',
      arabic: 'Arabic Language'
    };

    submitBtn.disabled = true;
    submitBtn.innerHTML = `
      <svg class="animate-spin w-4 h-4 mr-2 text-white" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path></svg>
      <span>Uploading Material...</span>
    `;

    try {
      // Read file as Base64
      const base64Data = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

      const payload = {
        title: titleInput.value.trim(),
        titleAr: titleArInput?.value.trim() || '',
        category: categorySelect.value,
        categoryLabel: categoryMap[categorySelect.value] || 'General',
        description: descInput?.value.trim() || 'Comprehensive course study guide & revision worksheet.',
        uploadedBy: tutorNameInput?.value.trim() || 'Ustadh (Daru-l-Amni)',
        fileName: file.name,
        fileBase64: base64Data
      };

      const res = await fetch('/api/materials/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        throw new Error("Server responded with error status: " + res.status);
      }

      const data = await res.json();
      if (data.success && data.material) {
        this.materials.unshift(data.material);
        this.render();

        // Close upload modal & reset form
        document.getElementById('tutor-upload-modal')?.classList.add('hidden');
        document.body.style.overflow = '';
        e.target.reset();
        document.getElementById('selected-file-notice')?.classList.add('hidden');

        // Scroll to materials section
        document.getElementById('materials')?.scrollIntoView({ behavior: 'smooth' });

        alert(`Alhamdulillah! "${data.material.title}" has been successfully published for student downloads.`);
      } else {
        alert("Upload error: " + (data.error || "Unknown error"));
      }
    } catch (err) {
      alert("Error uploading study material: " + err.message);
    } finally {
      submitBtn.disabled = false;
      submitBtn.innerHTML = `
        <svg class="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"></path></svg>
        <span>Publish Material for Students</span>
      `;
    }
  }
};
