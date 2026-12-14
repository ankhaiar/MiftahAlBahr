(() => {
  'use strict';

  const API = localStorage.getItem('miftah-repairs-api') || 'https://miftah-repairs-api.anissekhaiar.workers.dev';
  const LANG_KEY = 'miftah-repairs-language';
  const $ = id => document.getElementById(id);
  const state = {
    mode: 'neighbor',
    accountType: 'neighbor',
    lang: localStorage.getItem(LANG_KEY) || 'fr',
    token: sessionStorage.getItem('repairs-session') || '',
    user: null,
    tickets: [],
    openTicketId: null
  };
  const locale = {fr: 'fr-FR', en: 'en-GB', ar: 'ar-MA'};
  const messages = {
    fr: {
      headerTitle:'Signalements et suivi des travaux',languageLabel:'Langue',logout:'Déconnexion',residenceSpace:'ESPACE RÉSIDENCE',loginTitle:'Suivre un problème',loginIntro:'Voisins : utilisez le code remis pour votre appartement. Équipe technique et administration : connectez-vous avec votre compte.',neighbor:'Voisin',teamAdmin:'Équipe / Admin',building:'Immeuble',apartment:'Appartement',apartmentCode:'Code appartement',sixChars:'6 caractères minimum.',username:'Identifiant',password:'Mot de passe',signIn:'Se connecter',trackingSpace:'ESPACE DE SUIVI',appTitle:'Travaux et signalements',newReport:'Nouveau signalement',close:'Fermer',onBehalfBuilding:'Au nom de — immeuble',onBehalfApartment:'Au nom de — appartement',subject:'Sujet',subjectPlaceholder:'Ex. Fuite d’eau dans le hall',category:'Catégorie',plumbing:'Plomberie',electricity:'Électricité',elevator:'Ascenseur',cleanliness:'Propreté',landscaping:'Espaces verts',security:'Sécurité',other:'Autre',description:'Description',descriptionPlaceholder:'Décrivez le problème et son emplacement…',photos:'Photos',autoCompress:'Compression automatique avant envoi',photoHint:'Jusqu’à 4 photos, 1600 px et 350 Ko chacune (WebP).',submitReport:'Envoyer le signalement',administration:'ADMINISTRATION',manageAccess:'Gérer les accès',showAccounts:'Afficher les comptes',hideAccounts:'Masquer les comptes',neighborAccess:'Accès voisins',teamAccounts:'Comptes équipe',displayName:'Nom affiché',role:'Rôle',technician:'Technicien',administrator:'Administrateur',neighborCode:'Code voisin',temporaryPassword:'Mot de passe temporaire',createReset:'Créer / réinitialiser',recentReports:'Signalements récents',allStatuses:'Tous les statuts',statusOpen:'À traiter',statusProgress:'En cours',statusResolved:'Résolu',statusLabel:'Statut',createdBy:'Créé par',exchanges:'Échanges',noComments:'Aucun commentaire.',commentPlaceholder:'Ajouter un commentaire ou le compte-rendu d’intervention…',publish:'Publier',updateStatus:'Mettre à jour',commentsCount:'{{count}} commentaire(s)',reportedBy:'Signalé par {{name}}',emptyTickets:'Aucun signalement dans cette liste.',accountNeighbor:'Voisin',accountStaff:'Équipe',disabled:'désactivé',enable:'Réactiver',disable:'Désactiver',identityNeighbor:'Appartement {{apartment}}, immeuble {{building}}',identityStaff:'Connecté : {{name}} · {{role}}',setupError:'Le service doit être déployé et relié à cette page avant de pouvoir se connecter.',networkError:'Connexion impossible. Vérifiez votre connexion Internet.',requestFailed:'La demande a échoué (erreur {{status}}).',invalidOrigin:'Cette origine n’est pas autorisée.',invalidRequest:'Requête invalide.',neighborFieldsRequired:'Immeuble, appartement et code d’au moins 6 caractères requis.',tooManyAttempts:'Trop de tentatives. Réessayez dans 15 minutes.',invalidNeighborLogin:'Immeuble, appartement ou code incorrect.',invalidStaffLogin:'Identifiant ou mot de passe incorrect.',sessionExpired:'Session expirée. Reconnectez-vous.',loginRequired:'Connectez-vous pour continuer.',ticketFieldsRequired:'Le sujet, la description, l’immeuble et l’appartement sont requis.',invalidCategory:'Catégorie invalide.',ticketNotFound:'Signalement introuvable.',staffOnlyComment:'Seule l’équipe technique ou l’administration peut commenter.',commentRequired:'Ajoutez un commentaire ou une photo.',staffOnlyStatus:'Seule l’équipe technique ou l’administration peut modifier le statut.',invalidStatus:'Statut invalide.',photoNotFound:'Photo introuvable.',photoReadError:'Lecture de la photo impossible.',codeTooShort:'Le code voisin doit contenir au moins 6 caractères.',staffFieldsRequired:'Identifiant, nom, rôle et mot de passe de 12 caractères minimum requis.',invalidAccountType:'Type de compte invalide.',cannotDisableSelf:'Impossible de désactiver votre propre compte.',routeNotFound:'Page introuvable.',serverError:'Erreur interne du service.',maxFourPhotos:'Choisissez au maximum 4 photos.',imagesOnly:'Les pièces jointes doivent être des images.',sourceTooLarge:'Chaque image d’origine doit faire moins de 20 Mo.',compressedTooLarge:'Une image reste trop volumineuse après compression.',imageReadError:'Lecture d’image impossible.',secureUploadError:'Échec du stockage sécurisé de la photo.',invalidPhoto:'Photo invalide ou supérieure à 350 Ko.',photoSizeMismatch:'Taille de photo incohérente.'
    },
    en: {
      headerTitle:'Issue reports and maintenance updates',languageLabel:'Language',logout:'Log out',residenceSpace:'RESIDENT PORTAL',loginTitle:'Track an issue',loginIntro:'Residents: use the access code for your apartment. Maintenance staff and administrators: sign in with your account.',neighbor:'Resident',teamAdmin:'Staff / Admin',building:'Building',apartment:'Apartment',apartmentCode:'Apartment access code',sixChars:'At least 6 characters.',username:'Username',password:'Password',signIn:'Sign in',trackingSpace:'RESIDENT PORTAL',appTitle:'Maintenance and issue reports',newReport:'New report',close:'Close',onBehalfBuilding:'On behalf of — building',onBehalfApartment:'On behalf of — apartment',subject:'Subject',subjectPlaceholder:'For example: leak in the lobby',category:'Category',plumbing:'Plumbing',electricity:'Electrical',elevator:'Elevator',cleanliness:'Cleaning',landscaping:'Landscaping',security:'Security',other:'Other',description:'Description',descriptionPlaceholder:'Describe the issue and where it is…',photos:'Photos',autoCompress:'Images are compressed before upload',photoHint:'Up to 4 photos, 1600 px and 350 KB each (WebP).',submitReport:'Submit report',administration:'ADMINISTRATION',manageAccess:'Manage access',showAccounts:'Show accounts',hideAccounts:'Hide accounts',neighborAccess:'Resident access',teamAccounts:'Staff accounts',displayName:'Display name',role:'Role',technician:'Technician',administrator:'Administrator',neighborCode:'Resident code',temporaryPassword:'Temporary password',createReset:'Create / reset',recentReports:'Recent reports',allStatuses:'All statuses',statusOpen:'Open',statusProgress:'In progress',statusResolved:'Resolved',statusLabel:'Status',createdBy:'Created by',exchanges:'Updates',noComments:'No comments yet.',commentPlaceholder:'Add a comment or work update…',publish:'Post',updateStatus:'Update status',commentsCount:'{{count}} comment(s)',reportedBy:'Reported by {{name}}',emptyTickets:'No reports in this list.',accountNeighbor:'Resident',accountStaff:'Staff',disabled:'disabled',enable:'Enable',disable:'Disable',identityNeighbor:'Apartment {{apartment}}, building {{building}}',identityStaff:'Signed in: {{name}} · {{role}}',setupError:'The service must be deployed and connected to this page before you can sign in.',networkError:'Could not connect. Check your Internet connection.',requestFailed:'The request failed (error {{status}}).',invalidOrigin:'This origin is not allowed.',invalidRequest:'Invalid request.',neighborFieldsRequired:'Building, apartment and an access code of at least 6 characters are required.',tooManyAttempts:'Too many attempts. Try again in 15 minutes.',invalidNeighborLogin:'Incorrect building, apartment or access code.',invalidStaffLogin:'Incorrect username or password.',sessionExpired:'Your session has expired. Please sign in again.',loginRequired:'Please sign in to continue.',ticketFieldsRequired:'Subject, description, building and apartment are required.',invalidCategory:'Invalid category.',ticketNotFound:'Report not found.',staffOnlyComment:'Only maintenance staff or an administrator can comment.',commentRequired:'Add a comment or a photo.',staffOnlyStatus:'Only maintenance staff or an administrator can change the status.',invalidStatus:'Invalid status.',photoNotFound:'Photo not found.',photoReadError:'Could not load the photo.',codeTooShort:'The resident code must contain at least 6 characters.',staffFieldsRequired:'A username, name, role and password of at least 12 characters are required.',invalidAccountType:'Invalid account type.',cannotDisableSelf:'You cannot disable your own account.',routeNotFound:'Page not found.',serverError:'The service encountered an error.',maxFourPhotos:'Choose no more than 4 photos.',imagesOnly:'Attachments must be images.',sourceTooLarge:'Each original image must be under 20 MB.',compressedTooLarge:'An image is still too large after compression.',imageReadError:'Could not read the image.',secureUploadError:'Secure photo storage failed.',invalidPhoto:'Invalid photo or larger than 350 KB.',photoSizeMismatch:'Photo size does not match.'
    },
    ar: {
      headerTitle:'التبليغات وتتبع الأشغال',languageLabel:'اللغة',logout:'تسجيل الخروج',residenceSpace:'فضاء الإقامة',loginTitle:'تتبّع مشكلة',loginIntro:'السكان: استخدموا رمز الدخول الخاص بالشقة. الفريق التقني والإدارة: سجّلوا الدخول بحسابكم.',neighbor:'ساكن',teamAdmin:'الفريق / الإدارة',building:'العمارة',apartment:'الشقة',apartmentCode:'رمز دخول الشقة',sixChars:'6 أحرف على الأقل.',username:'اسم المستخدم',password:'كلمة المرور',signIn:'تسجيل الدخول',trackingSpace:'فضاء التتبع',appTitle:'الأشغال والتبليغات',newReport:'تبليغ جديد',close:'إغلاق',onBehalfBuilding:'نيابة عن — العمارة',onBehalfApartment:'نيابة عن — الشقة',subject:'الموضوع',subjectPlaceholder:'مثال: تسرب ماء في مدخل العمارة',category:'الفئة',plumbing:'السباكة',electricity:'الكهرباء',elevator:'المصعد',cleanliness:'النظافة',landscaping:'المساحات الخضراء',security:'السلامة',other:'أخرى',description:'الوصف',descriptionPlaceholder:'صفوا المشكلة وموقعها…',photos:'الصور',autoCompress:'تُضغط الصور تلقائياً قبل الإرسال',photoHint:'حتى 4 صور، بدقة 1600 بكسل وبحجم 350 كيلوبايت لكل صورة (WebP).',submitReport:'إرسال التبليغ',administration:'الإدارة',manageAccess:'إدارة الحسابات',showAccounts:'عرض الحسابات',hideAccounts:'إخفاء الحسابات',neighborAccess:'حسابات السكان',teamAccounts:'حسابات الفريق',displayName:'الاسم الظاهر',role:'الدور',technician:'تقني',administrator:'مدير',neighborCode:'رمز الساكن',temporaryPassword:'كلمة مرور مؤقتة',createReset:'إنشاء / إعادة ضبط',recentReports:'أحدث التبليغات',allStatuses:'كل الحالات',statusOpen:'مفتوح',statusProgress:'قيد الإنجاز',statusResolved:'تم الحل',statusLabel:'الحالة',createdBy:'أنشأه',exchanges:'المتابعة',noComments:'لا توجد تعليقات بعد.',commentPlaceholder:'أضيفوا تعليقاً أو تقرير التدخل…',publish:'نشر',updateStatus:'تحديث الحالة',commentsCount:'{{count}} تعليق',reportedBy:'أبلغ عنه {{name}}',emptyTickets:'لا توجد تبليغات في هذه القائمة.',accountNeighbor:'ساكن',accountStaff:'الفريق',disabled:'معطّل',enable:'إعادة التفعيل',disable:'تعطيل',identityNeighbor:'الشقة {{apartment}}، العمارة {{building}}',identityStaff:'تم تسجيل الدخول: {{name}} · {{role}}',setupError:'يجب نشر الخدمة وربطها بهذه الصفحة قبل تسجيل الدخول.',networkError:'تعذّر الاتصال. تحققوا من اتصال الإنترنت.',requestFailed:'تعذّر إتمام الطلب (الخطأ {{status}}).',invalidOrigin:'هذا المصدر غير مسموح به.',invalidRequest:'الطلب غير صالح.',neighborFieldsRequired:'العمارة والشقة ورمز دخول من 6 أحرف على الأقل مطلوبة.',tooManyAttempts:'محاولات كثيرة. أعيدوا المحاولة بعد 15 دقيقة.',invalidNeighborLogin:'العمارة أو الشقة أو رمز الدخول غير صحيح.',invalidStaffLogin:'اسم المستخدم أو كلمة المرور غير صحيحة.',sessionExpired:'انتهت الجلسة. سجّلوا الدخول من جديد.',loginRequired:'يرجى تسجيل الدخول للمتابعة.',ticketFieldsRequired:'الموضوع والوصف والعمارة والشقة مطلوبة.',invalidCategory:'الفئة غير صالحة.',ticketNotFound:'التبليغ غير موجود.',staffOnlyComment:'يمكن للفريق التقني أو الإدارة فقط إضافة تعليق.',commentRequired:'أضيفوا تعليقاً أو صورة.',staffOnlyStatus:'يمكن للفريق التقني أو الإدارة فقط تغيير الحالة.',invalidStatus:'الحالة غير صالحة.',photoNotFound:'الصورة غير موجودة.',photoReadError:'تعذّر تحميل الصورة.',codeTooShort:'يجب أن يتكوّن رمز الساكن من 6 أحرف على الأقل.',staffFieldsRequired:'اسم المستخدم والاسم والدور وكلمة مرور من 12 حرفاً على الأقل مطلوبة.',invalidAccountType:'نوع الحساب غير صالح.',cannotDisableSelf:'لا يمكن تعطيل حسابك الخاص.',routeNotFound:'الصفحة غير موجودة.',serverError:'حدث خطأ في الخدمة.',maxFourPhotos:'اختاروا 4 صور كحد أقصى.',imagesOnly:'يجب أن تكون المرفقات صوراً.',sourceTooLarge:'يجب ألا يتجاوز حجم الصورة الأصلية 20 ميغابايت.',compressedTooLarge:'ما زال حجم إحدى الصور كبيراً بعد الضغط.',imageReadError:'تعذّرت قراءة الصورة.',secureUploadError:'تعذّر حفظ الصورة بشكل آمن.',invalidPhoto:'الصورة غير صالحة أو يتجاوز حجمها 350 كيلوبايت.',photoSizeMismatch:'حجم الصورة غير متطابق.'
    }
  };

  const serverErrors = {
    'Origine non autorisée.':'invalidOrigin',
    'Requête invalide.':'invalidRequest',
    'Immeuble, appartement et code d’au moins 6 caractères requis.':'neighborFieldsRequired',
    'Trop de tentatives. Réessayez dans 15 minutes.':'tooManyAttempts',
    'Informations ou code incorrects.':'invalidNeighborLogin',
    'Identifiant ou mot de passe incorrect.':'invalidStaffLogin',
    'Session expirée.':'sessionExpired',
    'Connexion requise.':'loginRequired',
    'Sujet, description, immeuble et appartement requis.':'ticketFieldsRequired',
    'Catégorie invalide.':'invalidCategory',
    'Signalement introuvable.':'ticketNotFound',
    'Seule l’équipe technique ou l’administration peut commenter.':'staffOnlyComment',
    'Ajoutez un commentaire ou une photo.':'commentRequired',
    'Seule l’équipe technique ou l’administration peut modifier le statut.':'staffOnlyStatus',
    'Statut invalide.':'invalidStatus',
    'Photo introuvable.':'photoNotFound',
    'Lecture de la photo impossible.':'photoReadError',
    'Le code voisin doit contenir au moins 6 caractères.':'codeTooShort',
    'Identifiant, nom, rôle et mot de passe de 12 caractères minimum requis.':'staffFieldsRequired',
    'Type de compte invalide.':'invalidAccountType',
    'Impossible de désactiver votre propre compte.':'cannotDisableSelf',
    'Route introuvable.':'routeNotFound',
    'Erreur interne du service.':'serverError',
    'Maximum 4 photos par envoi.':'maxFourPhotos',
    'Photo invalide ou supérieure à 350 Ko.':'invalidPhoto',
    'Taille de photo incohérente.':'photoSizeMismatch',
    'Échec du stockage sécurisé de la photo.':'secureUploadError'
  };
  const categoryKeys = {'Plomberie':'plumbing','Électricité':'electricity','Ascenseur':'elevator','Propreté':'cleanliness','Espaces verts':'landscaping','Sécurité':'security','Autre':'other'};
  const roleKeys = {neighbor:'neighbor',technician:'technician',admin:'administrator'};
  const statusKeys = {open:'statusOpen',in_progress:'statusProgress',resolved:'statusResolved'};
  messages.fr.staffPasswordHint = '12 caractères minimum.';
  messages.en.staffPasswordHint = 'At least 12 characters.';
  messages.ar.staffPasswordHint = '12 حرفاً على الأقل.';
  messages.fr.emptyAccounts = 'Aucun compte créé.';
  messages.en.emptyAccounts = 'No accounts created yet.';
  messages.ar.emptyAccounts = 'لم يتم إنشاء أي حساب بعد.';
  messages.fr.saveUpdate = 'Publier la mise à jour';
  messages.en.saveUpdate = 'Publish update';
  messages.ar.saveUpdate = 'نشر التحديث';

  function t(key, values = {}) {
    let text = messages[state.lang]?.[key] || messages.fr[key] || key;
    for (const [name, value] of Object.entries(values)) text = text.replaceAll(`{{${name}}}`, String(value));
    return text;
  }
  function trError(message, status) {
    const key = serverErrors[message];
    if (key) return t(key);
    if (message === 'Chaque image d’origine doit faire moins de 20 Mo.') return t('sourceTooLarge');
    if (message === 'Les pièces jointes doivent être des images.') return t('imagesOnly');
    if (message === 'Choisissez au maximum 4 photos.') return t('maxFourPhotos');
    if (message === 'Une image reste trop volumineuse après compression.') return t('compressedTooLarge');
    if (message === 'Lecture d’image impossible.') return t('imageReadError');
    return t('requestFailed', {status: status || '—'});
  }
  const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));

  function applyLanguage() {
    const lang = messages[state.lang] ? state.lang : 'fr';
    state.lang = lang;
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    $('languageSelect').value = lang;
    document.title = `${t('appTitle')} | Miftah Al Bahr`;
    document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => { el.placeholder = t(el.dataset.i18nPlaceholder); });
    document.querySelectorAll('[data-i18n-aria]').forEach(el => { el.setAttribute('aria-label', t(el.dataset.i18nAria)); });
    $('languageSelect').setAttribute('aria-label', t('languageLabel'));
    $('statusFilter').setAttribute('aria-label', t('statusLabel'));
    $('accessCode').minLength = 6;
    $('accountSecret').minLength = state.accountType === 'staff' ? 12 : 6;
    updateAccountFormLanguage();
    $('toggleAccounts').textContent = $('accounts').classList.contains('hidden') ? t('showAccounts') : t('hideAccounts');
    if (state.user) {
      renderIdentity();
      renderTickets();
      if (state.user.role === 'admin' && !$('accounts').classList.contains('hidden')) loadAccounts();
      if (state.openTicketId && $('detailDialog').open) openTicket(state.openTicketId);
    }
  }
  $('languageSelect').addEventListener('change', () => {
    state.lang = $('languageSelect').value;
    localStorage.setItem(LANG_KEY, state.lang);
    applyLanguage();
  });

  async function api(path, options = {}) {
    const headers = new Headers(options.headers || {});
    if (state.token) headers.set('Authorization', `Bearer ${state.token}`);
    if (options.body && !(options.body instanceof FormData)) headers.set('Content-Type', 'application/json');
    let response;
    try { response = await fetch(API + path, {...options, headers}); }
    catch { throw new Error(t('networkError')); }
    const data = response.status === 204 ? {} : await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(trError(data.error, response.status));
    return data;
  }

  function setMode(mode) {
    state.mode = mode;
    document.querySelectorAll('[data-mode]').forEach(button => button.classList.toggle('active', button.dataset.mode === mode));
    const isNeighbor = mode === 'neighbor';
    ['buildingWrap','apartmentWrap','codeWrap'].forEach(id => $(id).classList.toggle('hidden', !isNeighbor));
    ['usernameWrap','passwordWrap'].forEach(id => $(id).classList.toggle('hidden', isNeighbor));
    $('building').required = isNeighbor;
    $('apartment').required = isNeighbor;
    $('accessCode').required = isNeighbor;
    $('accessCode').minLength = 6;
    $('username').required = !isNeighbor;
    $('password').required = !isNeighbor;
  }
  document.querySelectorAll('[data-mode]').forEach(button => button.addEventListener('click', () => setMode(button.dataset.mode)));

  $('loginForm').addEventListener('submit', async event => {
    event.preventDefault();
    $('loginError').textContent = '';
    try {
      const neighbor = state.mode === 'neighbor';
      const result = await api(neighbor ? '/api/auth/neighbor' : '/api/auth/staff', {
        method: 'POST',
        body: JSON.stringify(neighbor
          ? {building:$('building').value, apartment:$('apartment').value, code:$('accessCode').value}
          : {username:$('username').value, password:$('password').value})
      });
      state.token = result.token;
      state.user = result.user;
      sessionStorage.setItem('repairs-session', state.token);
      await showApp();
    } catch (error) { $('loginError').textContent = error.message; }
  });

  $('logout').addEventListener('click', async () => {
    try { await api('/api/auth/logout', {method:'POST', body:'{}'}); } catch {}
    state.token = '';
    state.user = null;
    state.tickets = [];
    state.openTicketId = null;
    sessionStorage.removeItem('repairs-session');
    $('appView').classList.add('hidden');
    $('loginView').classList.remove('hidden');
    $('logout').classList.add('hidden');
  });
  $('newTicket').addEventListener('click', () => $('ticketFormPanel').classList.remove('hidden'));
  document.querySelectorAll('[data-close]').forEach(button => button.addEventListener('click', () => $(button.dataset.close).classList.add('hidden')));
  $('statusFilter').addEventListener('change', renderTickets);
  $('toggleAccounts').addEventListener('click', () => {
    $('accounts').classList.toggle('hidden');
    $('toggleAccounts').textContent = $('accounts').classList.contains('hidden') ? t('showAccounts') : t('hideAccounts');
    if (!$('accounts').classList.contains('hidden')) loadAccounts();
  });
  document.querySelectorAll('[data-account]').forEach(button => button.addEventListener('click', () => setAccountType(button.dataset.account)));

  function setAccountType(type) {
    state.accountType = type;
    document.querySelectorAll('[data-account]').forEach(button => button.classList.toggle('active', button.dataset.account === type));
    document.querySelectorAll('.account-neighbor').forEach(el => el.classList.toggle('hidden', type !== 'neighbor'));
    document.querySelectorAll('.account-staff').forEach(el => el.classList.toggle('hidden', type !== 'staff'));
    $('accountBuilding').required = type === 'neighbor';
    $('accountApartment').required = type === 'neighbor';
    $('accountUsername').required = type === 'staff';
    $('accountDisplayName').required = type === 'staff';
    $('accountRole').required = type === 'staff';
    $('accountSecret').minLength = type === 'staff' ? 12 : 6;
    updateAccountFormLanguage();
  }
  function updateAccountFormLanguage() {
    if (!$('accountSecretLabel')) return;
    $('accountSecretLabel').textContent = state.accountType === 'staff' ? t('temporaryPassword') : t('neighborCode');
    $('accountSecretHint').textContent = state.accountType === 'staff' ? t('staffPasswordHint') : t('sixChars');
  }

  $('accountForm').addEventListener('submit', async event => {
    event.preventDefault();
    $('accountError').textContent = '';
    try {
      const body = state.accountType === 'neighbor'
        ? {type:'neighbor', building:$('accountBuilding').value, apartment:$('accountApartment').value, code:$('accountSecret').value}
        : {type:'staff', username:$('accountUsername').value, display_name:$('accountDisplayName').value, role:$('accountRole').value, password:$('accountSecret').value};
      await api('/api/admin/accounts', {method:'POST', body:JSON.stringify(body)});
      event.target.reset();
      await loadAccounts();
    } catch (error) { $('accountError').textContent = error.message; }
  });

  $('ticketForm').addEventListener('submit', async event => {
    event.preventDefault();
    $('ticketError').textContent = '';
    const button = event.submitter;
    button.disabled = true;
    try {
      const photos = await compressFiles($('ticketPhotos').files);
      const body = {title:$('title').value, category:$('category').value, description:$('description').value, photos};
      if (state.user.role === 'admin') {
        body.building = $('reportedBuilding').value;
        body.apartment = $('reportedApartment').value;
      }
      await api('/api/tickets', {method:'POST', body:JSON.stringify(body)});
      event.target.reset();
      $('ticketFormPanel').classList.add('hidden');
      await loadTickets();
    } catch (error) { $('ticketError').textContent = error.message; }
    finally { button.disabled = false; }
  });

  async function compressFiles(fileList) {
    const files = [...fileList];
    if (files.length > 4) throw new Error(t('maxFourPhotos'));
    const output = [];
    for (const file of files) {
      if (!file.type.startsWith('image/')) throw new Error(t('imagesOnly'));
      if (file.size > 20 * 1024 * 1024) throw new Error(t('sourceTooLarge'));
      const image = await createImageBitmap(file);
      const scale = Math.min(1, 1600 / Math.max(image.width, image.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(image.width * scale));
      canvas.height = Math.max(1, Math.round(image.height * scale));
      canvas.getContext('2d', {alpha:false}).drawImage(image, 0, 0, canvas.width, canvas.height);
      image.close();
      let quality = .72, blob;
      do {
        blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/webp', quality));
        quality -= .08;
      } while (blob && blob.size > 350 * 1024 && quality >= .4);
      if (!blob || blob.size > 350 * 1024) throw new Error(t('compressedTooLarge'));
      const data = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error(t('imageReadError')));
        reader.readAsDataURL(blob);
      });
      output.push({data, size:blob.size});
    }
    return output;
  }

  function renderIdentity() {
    if (state.user.role === 'neighbor') {
      $('identity').textContent = t('identityNeighbor', {apartment:state.user.apartment, building:state.user.building});
    } else {
      $('identity').textContent = t('identityStaff', {name:state.user.display_name, role:t(roleKeys[state.user.role] || 'technician')});
    }
  }
  async function showApp() {
    $('loginView').classList.add('hidden');
    $('appView').classList.remove('hidden');
    $('logout').classList.remove('hidden');
    renderIdentity();
    const isAdmin = state.user.role === 'admin';
    $('adminPanel').classList.toggle('hidden', !isAdmin);
    document.querySelectorAll('.admin-only').forEach(el => el.classList.toggle('hidden', !isAdmin));
    await loadTickets();
    if (isAdmin && !$('accounts').classList.contains('hidden')) await loadAccounts();
  }

  async function loadTickets() {
    try {
      const data = await api('/api/tickets');
      state.tickets = data.tickets || [];
      renderTickets();
    } catch (error) { $('ticketList').innerHTML = `<div class="notice">${escape(error.message)}</div>`; }
  }
  function renderTickets() {
    const filter = $('statusFilter').value;
    const list = state.tickets.filter(ticket => !filter || ticket.status === filter);
    $('ticketList').innerHTML = list.length ? list.map(ticket => `
      <article class="ticket-card" tabindex="0" role="button" data-ticket="${escape(ticket.id)}" aria-label="${escape(ticket.title)}">
        <div class="ticket-card-head"><div><h3>${escape(ticket.title)}</h3>
          <div class="meta"><span>${escape(t(categoryKeys[ticket.category] || 'other'))}</span><span>·</span><span>${escape(ticket.building)} / ${escape(ticket.apartment)}</span><span>·</span><span>${new Date(ticket.created_at).toLocaleDateString(locale[state.lang])}</span></div>
        </div><span class="badge status-${escape(ticket.status)}">${escape(t(statusKeys[ticket.status] || 'statusOpen'))}</span></div>
        <p>${escape(ticket.description)}</p>
        <div class="meta"><span>${escape(t('commentsCount', {count:Number(ticket.comment_count)||0}))}</span><span>·</span><span>${escape(t('reportedBy', {name:ticket.created_by_name}))}</span></div>
      </article>`).join('') : `<div class="empty">${escape(t('emptyTickets'))}</div>`;
    document.querySelectorAll('[data-ticket]').forEach(el => {
      el.addEventListener('click', () => openTicket(el.dataset.ticket));
      el.addEventListener('keydown', event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); openTicket(el.dataset.ticket); } });
    });
  }

  function revokePrivatePhotoUrls(root = $('ticketDetail')) {
    root.querySelectorAll('[data-object-url]').forEach(image => {
      URL.revokeObjectURL(image.dataset.objectUrl);
      delete image.dataset.objectUrl;
    });
  }
  async function loadPrivatePhotos(root = $('ticketDetail')) {
    const ticketId = state.openTicketId;
    const images = [...root.querySelectorAll('img[data-photo-url]')];
    await Promise.all(images.map(async image => {
      try {
        const response = await fetch(API + image.dataset.photoUrl, {
          headers: {Authorization:`Bearer ${state.token}`},
          cache: 'no-store'
        });
        if (!response.ok) throw new Error('Photo unavailable');
        const blob = await response.blob();
        if (!blob.type.startsWith('image/')) throw new Error('Invalid photo response');
        const objectUrl = URL.createObjectURL(blob);
        if (!image.isConnected || state.openTicketId !== ticketId) {
          URL.revokeObjectURL(objectUrl);
          return;
        }
        image.dataset.objectUrl = objectUrl;
        image.src = objectUrl;
      } catch {
        if (!image.isConnected || state.openTicketId !== ticketId) return;
        image.alt = t('photoReadError');
        image.classList.add('photo-error');
      }
    }));
  }
  $('detailDialog').addEventListener('close', () => {
    revokePrivatePhotoUrls();
    state.openTicketId = null;
  });

  async function openTicket(id) {
    state.openTicketId = id;
    try {
      const {ticket, comments, photos} = await api(`/api/tickets/${encodeURIComponent(id)}`);
      const isStaff = state.user.role !== 'neighbor';
      revokePrivatePhotoUrls();
      const photoMarkup = items => items.map(photo => `<img data-photo-url="${escape(photo.url)}" alt="${escape(t('photos'))}" loading="lazy">`).join('');
      $('ticketDetail').innerHTML = `
        <p class="eyebrow">${escape(t(categoryKeys[ticket.category] || 'other'))} · ${escape(ticket.building)} / ${escape(ticket.apartment)}</p>
        <h2>${escape(ticket.title)}</h2>
        <p class="meta">${escape(t('statusLabel'))} : <span class="badge status-${escape(ticket.status)}">${escape(t(statusKeys[ticket.status] || 'statusOpen'))}</span> · ${escape(t('createdBy'))} ${escape(ticket.created_by_name)} · ${new Date(ticket.created_at).toLocaleString(locale[state.lang])}</p>
        <p class="detail-description">${escape(ticket.description)}</p>
        <div class="photo-grid">${photoMarkup(photos)}</div>
        <h3>${escape(t('exchanges'))}</h3>
        <div>${comments.map(comment => `<article class="comment"><strong>${escape(comment.author_name)} · ${escape(t(roleKeys[comment.author_role] || 'neighbor'))}</strong><small> — ${new Date(comment.created_at).toLocaleString(locale[state.lang])}</small><p>${escape(comment.body)}</p><div class="photo-grid">${photoMarkup(comment.photos || [])}</div></article>`).join('') || `<p class="muted">${escape(t('noComments'))}</p>`}</div>
        ${isStaff ? `<form id="commentForm" class="actions"><textarea id="commentBody" maxlength="2000" placeholder="${escape(t('commentPlaceholder'))}"></textarea><label class="file-action"><span>${escape(t('photos'))}</span><input id="commentPhotos" type="file" accept="image/*" multiple></label><label class="status-action"><span>${escape(t('statusLabel'))}</span><select id="ticketStatus"><option value="open" ${ticket.status==='open'?'selected':''}>${escape(t('statusOpen'))}</option><option value="in_progress" ${ticket.status==='in_progress'?'selected':''}>${escape(t('statusProgress'))}</option><option value="resolved" ${ticket.status==='resolved'?'selected':''}>${escape(t('statusResolved'))}</option></select></label><button class="button primary">${escape(t('saveUpdate'))}</button></form>` : ''}`;
      if (!$('detailDialog').open) $('detailDialog').showModal();
      loadPrivatePhotos();
      if (isStaff) {
        $('commentForm').addEventListener('submit', async event => {
          event.preventDefault();
          const submitButton = event.submitter;
          submitButton.disabled = true;
          try {
            const files = await compressFiles($('commentPhotos').files);
            await api(`/api/tickets/${encodeURIComponent(id)}/comments`, {method:'POST', body:JSON.stringify({body:$('commentBody').value, photos:files, status:$('ticketStatus').value})});
            await loadTickets();
            await openTicket(id);
          } catch (error) { alert(error.message); }
          finally { submitButton.disabled = false; }
        });
      }
    } catch (error) { alert(error.message); }
  }

  async function loadAccounts() {
    try {
      const {accounts} = await api('/api/admin/accounts');
      $('accountList').innerHTML = accounts.map(account => {
        const type = account.type === 'neighbor' ? t('accountNeighbor') : t('accountStaff');
        const name = account.display_name || `${account.building} / ${account.apartment}`;
        const enabled = Boolean(account.enabled);
        return `<div class="account-row"><span><b>${escape(name)}</b><small> · ${escape(type)}${enabled ? '' : ` · ${escape(t('disabled'))}`}</small></span><button data-account-id="${escape(account.id)}" data-type="${escape(account.type)}" data-enabled="${enabled}">${escape(t(enabled ? 'disable' : 'enable'))}</button></div>`;
      }).join('') || `<p class="muted">${escape(t('emptyAccounts'))}</p>`;
      document.querySelectorAll('[data-account-id]').forEach(button => button.addEventListener('click', async () => {
        try {
          await api(`/api/admin/accounts/${encodeURIComponent(button.dataset.accountId)}`, {method:'PATCH', body:JSON.stringify({enabled:button.dataset.enabled !== 'true', type:button.dataset.type})});
          await loadAccounts();
        } catch (error) { $('accountError').textContent = error.message; }
      }));
    } catch (error) { $('accountError').textContent = error.message; }
  }

  async function boot() {
    applyLanguage();
    setMode('neighbor');
    setAccountType('neighbor');
    try {
      const response = await fetch(API + '/health');
      if (!response.ok) throw new Error();
      $('setupNotice').classList.add('hidden');
    } catch {
      $('setupNotice').textContent = t('setupError');
      $('setupNotice').classList.remove('hidden');
    }
    if (state.token) {
      try {
        const {user} = await api('/api/auth/session');
        state.user = user;
        await showApp();
      } catch {
        state.token = '';
        sessionStorage.removeItem('repairs-session');
      }
    }
  }
  boot();
})();
