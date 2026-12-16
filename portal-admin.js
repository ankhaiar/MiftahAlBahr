(() => {
  'use strict';

  const API = 'https://miftah-repairs-api.anissekhaiar.workers.dev';
  const TOKEN_KEY = 'miftah-portal-admin-token';
  const $ = id => document.getElementById(id);
  const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  let token = sessionStorage.getItem(TOKEN_KEY) || '';
  let sections = [];
  let selectedImageFile = null;
  let imagePreviewUrl = '';

  async function api(path, options = {}) {
    const headers = new Headers(options.headers || {});
    if (token) headers.set('Authorization', `Bearer ${token}`);
    if (options.body) headers.set('Content-Type','application/json');
    const response = await fetch(API + path, {...options,headers});
    const data = response.status === 204 ? {} : await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || `Erreur ${response.status}`);
    return data;
  }

  function showManager() {
    $('loginPanel').classList.add('hidden');
    $('managerPanel').classList.remove('hidden');
  }

  async function loadSections() {
    $('managerError').textContent = '';
    try {
      const result = await api('/api/admin/portal-sections');
      sections = result.sections || [];
      renderSections();
    } catch (error) {
      $('managerError').textContent = error.message;
    }
  }

  function renderSections() {
    $('sectionList').innerHTML = sections.map(section => `
      <article class="section-row">
        <div class="section-info"><strong>${escapeHtml(section.title.fr)}</strong><small>${escapeHtml(section.url)} · ${section.position}</small><div><span class="badge ${section.visible?'':'inactive'}">${section.visible?'Active':'Suspendue'}</span></div></div>
        <div class="section-actions">
          <button class="action-button" type="button" data-action="edit" data-id="${escapeHtml(section.id)}">Modifier</button>
          <button class="action-button" type="button" data-action="toggle" data-id="${escapeHtml(section.id)}">${section.visible?'Suspendre':'Activer'}</button>
          <button class="action-button delete" type="button" data-action="delete" data-id="${escapeHtml(section.id)}">Supprimer</button>
        </div>
      </article>`).join('') || '<p class="muted">Aucune section. Ajoute la première rubrique.</p>';
    $('sectionList').querySelectorAll('[data-action]').forEach(button => button.addEventListener('click', () => handleSectionAction(button.dataset.action,button.dataset.id)));
  }

  function fillForm(section = null) {
    $('sectionForm').reset();
    selectedImageFile = null;
    clearImagePreview();
    $('sectionId').value = section?.id || `section-${crypto.randomUUID()}`;
    $('sectionUrl').value = section?.url || '';
    $('sectionImage').value = section?.image || '';
    showImagePreview(section?.image || '');
    $('titleFr').value = section?.title.fr || '';
    $('titleEn').value = section?.title.en || '';
    $('titleAr').value = section?.title.ar || '';
    $('descriptionFr').value = section?.description.fr || '';
    $('descriptionEn').value = section?.description.en || '';
    $('descriptionAr').value = section?.description.ar || '';
    $('sectionPosition').value = section?.position ?? (sections.length ? Math.max(...sections.map(item => item.position)) + 10 : 10);
    $('sectionVisible').checked = section ? section.visible : true;
    $('formHeading').textContent = section ? 'Modifier la section' : 'Nouvelle section';
    $('sectionForm').classList.remove('hidden');
    $('sectionUrl').focus();
  }

  function clearImagePreview() {
    if (imagePreviewUrl.startsWith('blob:')) URL.revokeObjectURL(imagePreviewUrl);
    imagePreviewUrl = '';
    $('sectionImagePreview').classList.add('hidden');
    $('sectionImagePreviewImg').removeAttribute('src');
  }

  function showImagePreview(source) {
    clearImagePreview();
    if (!source) return;
    imagePreviewUrl = source;
    $('sectionImagePreviewImg').src = source;
    $('sectionImagePreview').classList.remove('hidden');
    $('sectionImagePreviewImg').onerror = () => $('sectionImagePreview').classList.add('hidden');
    $('sectionImagePreviewImg').onload = () => $('sectionImagePreview').classList.remove('hidden');
  }

  async function compressSectionImage(file) {
    if (file.size > 20 * 1024 * 1024) throw new Error('L’image doit faire moins de 20 Mo.');
    const objectUrl = URL.createObjectURL(file);
    try {
      const image = new Image();
      image.src = objectUrl;
      await image.decode();
      const scale = Math.min(1, 1600 / Math.max(image.naturalWidth, image.naturalHeight));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
      canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
      let quality = 0.82, blob;
      do {
        blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/webp', quality));
        quality -= 0.08;
      } while (blob && blob.size > 350 * 1024 && quality >= 0.34);
      if (!blob || blob.type !== 'image/webp' || blob.size > 350 * 1024) throw new Error('Impossible de compresser cette image sous 350 Ko.');
      const data = await new Promise((resolve,reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error('Lecture de l’image impossible.'));
        reader.readAsDataURL(blob);
      });
      return {data,size:blob.size};
    } finally { URL.revokeObjectURL(objectUrl); }
  }

  $('sectionImage').addEventListener('input', () => {
    selectedImageFile = null;
    $('sectionImageFile').value = '';
    showImagePreview($('sectionImage').value.trim());
  });
  $('sectionImageFile').addEventListener('change', () => {
    selectedImageFile = $('sectionImageFile').files?.[0] || null;
    if (selectedImageFile) {
      $('sectionImage').value = '';
      showImagePreview(URL.createObjectURL(selectedImageFile));
    }
  });

  function formValue() {
    return {
      id:$('sectionId').value,
      url:$('sectionUrl').value.trim(),
      image:$('sectionImage').value.trim(),
      title:{fr:$('titleFr').value.trim(),en:$('titleEn').value.trim(),ar:$('titleAr').value.trim()},
      description:{fr:$('descriptionFr').value.trim(),en:$('descriptionEn').value.trim(),ar:$('descriptionAr').value.trim()},
      position:Number($('sectionPosition').value),
      visible:$('sectionVisible').checked
    };
  }

  async function handleSectionAction(action,id) {
    const section = sections.find(item => item.id === id);
    if (!section) return;
    if (action === 'edit') { fillForm(section); return; }
    if (action === 'delete' && !confirm(`Supprimer définitivement la section « ${section.title.fr} » ?`)) return;
    $('managerError').textContent = '';
    try {
      if (action === 'delete') {
        await api(`/api/admin/portal-sections/${encodeURIComponent(id)}`,{method:'DELETE'});
      } else {
        await api(`/api/admin/portal-sections/${encodeURIComponent(id)}`,{method:'PATCH',body:JSON.stringify({...section,visible:!section.visible})});
      }
      await loadSections();
    } catch (error) { $('managerError').textContent = error.message; }
  }

  $('loginForm').addEventListener('submit',async event => {
    event.preventDefault();
    $('loginError').textContent = '';
    const button = event.submitter;
    button.disabled = true;
    try {
      const result = await api('/api/auth/staff',{method:'POST',body:JSON.stringify({username:$('username').value,password:$('password').value})});
      if (result.user?.role !== 'admin') throw new Error('Ce compte n’a pas les droits administrateur.');
      token = result.token;
      sessionStorage.setItem(TOKEN_KEY,token);
      showManager();
      await loadSections();
    } catch (error) { $('loginError').textContent = error.message; }
    finally { button.disabled = false; }
  });

  $('newSection').addEventListener('click',() => fillForm());
  $('cancelSection').addEventListener('click',() => $('sectionForm').classList.add('hidden'));
  $('sectionForm').addEventListener('submit',async event => {
    event.preventDefault();
    $('managerError').textContent = '';
    const section = formValue();
    const existing = sections.some(item => item.id === section.id);
    const button = event.submitter;
    button.disabled = true;
    try {
      if (selectedImageFile) {
        $('managerError').textContent = 'Compression et envoi de l’image…';
        const compressed = await compressSectionImage(selectedImageFile);
        const uploaded = await api('/api/admin/portal-section-image',{method:'POST',body:JSON.stringify(compressed)});
        section.image = uploaded.url;
        $('sectionImage').value = uploaded.url;
        selectedImageFile = null;
        $('sectionImageFile').value = '';
        showImagePreview(uploaded.url);
      }
      await api(existing ? `/api/admin/portal-sections/${encodeURIComponent(section.id)}` : '/api/admin/portal-sections',{
        method:existing?'PATCH':'POST',body:JSON.stringify(section)
      });
      $('sectionForm').classList.add('hidden');
      await loadSections();
    } catch (error) { $('managerError').textContent = error.message; }
    finally { button.disabled = false; }
  });

  $('logout').addEventListener('click',async () => {
    try { await api('/api/auth/logout',{method:'POST',body:'{}'}); } catch {}
    token = '';
    sessionStorage.removeItem(TOKEN_KEY);
    $('managerPanel').classList.add('hidden');
    $('loginPanel').classList.remove('hidden');
    $('password').value = '';
  });

  if (token) {
    api('/api/auth/session').then(({user}) => {
      if (user?.role !== 'admin') throw new Error('Connexion administrateur requise.');
      showManager();
      return loadSections();
    }).catch(() => {
      token = '';
      sessionStorage.removeItem(TOKEN_KEY);
    });
  }
})();
