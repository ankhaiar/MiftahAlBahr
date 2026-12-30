(() => {
  'use strict';

  const API = localStorage.getItem('miftah-repairs-api') || 'https://miftah-repairs-api.anissekhaiar.workers.dev';
  const LANG_KEY = 'miftah-repairs-language';
  const TICKET_VIEW_KEY = 'miftah-repairs-ticket-view';
  const $ = id => document.getElementById(id);
  const state = {
    mode: 'neighbor',
    accountType: 'neighbor',
    editingAccount: null,
    lang: localStorage.getItem(LANG_KEY) || 'fr',
    token: sessionStorage.getItem('repairs-session') || '',
    user: null,
    tickets: [],
    statuses: [],
    dashboardData: null,
    adminView: 'incidents',
    ticketView: localStorage.getItem(TICKET_VIEW_KEY) === 'list' ? 'list' : 'cards',
    ticketPage: 1, accountPage: 1, activityPage: 1, dashboardPage: 1,
    heartbeatTimer: null,
    activityRefreshTimer: null,
    photoFiles: {ticket:[], comment:[]},
    openTicketId: null
  };
  const locale = {fr: 'fr-FR', en: 'en-GB', ar: 'ar-MA'};
  const dashboardText = {
    fr:{incidentTab:'Incidents',dashboardTab:'Tableau de bord',accountsTab:'Gestion des comptes',dashboardTitle:'Vue globale des incidents',refreshDashboard:'Actualiser',fromDate:'Du',toDate:'Au',allBuildings:'Tous les immeubles',allCategories:'Toutes les catégories',totalTickets:'Incidents au total',openTickets:'À traiter',progressTickets:'En cours',resolvedTickets:'Résolus',resolutionRate:'Taux de résolution',averageResolution:'Délai moyen de résolution',statusDistribution:'Répartition par statut',monthlyTrend:'Incidents par mois',categoryDistribution:'Incidents par catégorie',buildingDistribution:'Incidents par immeuble',incidentDetails:'Incident et historique',openedBy:'Ouvert par',interveners:'Intervenants',resolutionConfirmer:'Validation',activityDetails:'Historique détaillé',openTicket:'Ouvrir le dossier',noDashboardTickets:'Aucun incident pour ces filtres.',noInterveners:'Aucun intervenant enregistré',notReviewed:'Pas encore confirmé',confirmed:'Confirmé',rejected:'Contesté',created:'Signalement créé',commentAdded:'Commentaire ou intervention',statusChanged:'Statut modifié',resolutionConfirmed:'Résolution confirmée',resolutionRejected:'Problème déclaré persistant',reopened:'Incident rouvert par l’admin',ticketEdited:'Dossier modifié',commonAreas:'Parties communes',dayUnit:'j'},
    en:{incidentTab:'Incidents',dashboardTab:'Dashboard',accountsTab:'Account management',dashboardTitle:'Incident overview',refreshDashboard:'Refresh',fromDate:'From',toDate:'To',allBuildings:'All buildings',allCategories:'All categories',totalTickets:'Total incidents',openTickets:'Open',progressTickets:'In progress',resolvedTickets:'Resolved',resolutionRate:'Resolution rate',averageResolution:'Average resolution time',statusDistribution:'By status',monthlyTrend:'Incidents by month',categoryDistribution:'By category',buildingDistribution:'By building',incidentDetails:'Incident and history',openedBy:'Opened by',interveners:'Contributors',resolutionConfirmer:'Review',activityDetails:'Full activity history',openTicket:'Open record',noDashboardTickets:'No incidents match these filters.',noInterveners:'No contributor recorded',notReviewed:'Not reviewed yet',confirmed:'Confirmed',rejected:'Contested',created:'Incident created',commentAdded:'Comment or intervention',statusChanged:'Status changed',resolutionConfirmed:'Resolution confirmed',resolutionRejected:'Problem reported as ongoing',reopened:'Incident reopened by admin',ticketEdited:'Record edited',commonAreas:'Common areas',dayUnit:'d'},
    ar:{incidentTab:'التبليغات',dashboardTab:'لوحة القيادة',accountsTab:'إدارة الحسابات',dashboardTitle:'نظرة عامة على التبليغات',refreshDashboard:'تحديث',fromDate:'من',toDate:'إلى',allBuildings:'كل العمارات',allCategories:'كل الفئات',totalTickets:'إجمالي التبليغات',openTickets:'قيد المعالجة',progressTickets:'قيد الإنجاز',resolvedTickets:'تم حلها',resolutionRate:'نسبة الحل',averageResolution:'متوسط مدة الحل',statusDistribution:'حسب الحالة',monthlyTrend:'التبليغات حسب الشهر',categoryDistribution:'حسب الفئة',buildingDistribution:'حسب العمارة',incidentDetails:'التبليغ وسجل المتابعة',openedBy:'أبلغ عنه',interveners:'المتدخلون',resolutionConfirmer:'التحقق',activityDetails:'سجل النشاط الكامل',openTicket:'فتح الملف',noDashboardTickets:'لا توجد تبليغات بهذه الفلاتر.',noInterveners:'لا يوجد متدخل مسجل',notReviewed:'لم تتم المراجعة بعد',confirmed:'مؤكد',rejected:'تم الاعتراض',created:'إنشاء التبليغ',commentAdded:'تعليق أو تدخل',statusChanged:'تغيير الحالة',resolutionConfirmed:'تأكيد الحل',resolutionRejected:'الإبلاغ عن استمرار المشكلة',reopened:'إعادة فتح التبليغ من المدير',ticketEdited:'تعديل الملف',commonAreas:'الأجزاء المشتركة',dayUnit:'ي'}
  };
  const dt = key => dashboardText[state.lang]?.[key] || dashboardText.fr[key] || key;
  const messages = {
    fr: {
      enableNotifications:'Activer les notifications',disableNotifications:'Désactiver les notifications',notificationsUnsupported:'Notifications indisponibles sur ce navigateur.',notificationsDenied:'Autorisation de notification refusée.',notificationsError:'Impossible d’activer les notifications.',headerTitle:'Signalements et suivi des travaux',languageLabel:'Langue',logout:'Déconnexion',residenceSpace:'ESPACE RÉSIDENCE',loginTitle:'Suivre un problème',loginIntro:'Voisins, Service qualité et Community : utilisez le code de votre appartement. Administration : connectez-vous avec votre compte.',neighbor:'Voisin',teamAdmin:'Admin',building:'Immeuble',apartment:'Appartement',phoneNumber:'Téléphone / WhatsApp',apartmentCode:'Code appartement',sixChars:'6 caractères minimum.',username:'Identifiant',password:'Mot de passe',signIn:'Se connecter',trackingSpace:'ESPACE DE SUIVI',appTitle:'Travaux et signalements',newReport:'Nouveau signalement',incidentLocation:'Emplacement du signalement',chooseLocation:'Choisir un emplacement…',myBuildingApartment:'Immeuble / Appartement',residenceCommonArea:'Partie commune / Résidence',locationRequired:'Choisissez l’emplacement du signalement.',close:'Fermer',onBehalfBuilding:'Immeuble concerné',onBehalfApartment:'Appartement concerné',subject:'Sujet',subjectPlaceholder:'Ex. Fuite d’eau dans le hall',category:'Catégorie',plumbing:'Plomberie',electricity:'Électricité',elevator:'Ascenseur',cleanliness:'Propreté',landscaping:'Espaces verts',security:'Sécurité',other:'Autre',description:'Description',descriptionPlaceholder:'Décrivez le problème et son emplacement…',photos:'Photos',autoCompress:'Compression automatique avant envoi',photoHint:'Jusqu’à 4 photos, 1600 px et 350 Ko chacune (WebP).',submitReport:'Envoyer le signalement',administration:'ADMINISTRATION',manageAccess:'Gérer les accès',activityTab:'Connexions',activityTitle:'Activité des connexions',activityPrivacyNotice:'Ville et pays estimés par Cloudflare, sans adresse IP. Historique conservé 30 jours.',account:'Compte',city:'Ville',country:'Pays',connectionLocation:'Ville / pays',lastConnection:'Connexion',lastActivity:'Dernière activité',connectionStatus:'État',active:'Actif',inactive:'Inactif',unknownLocation:'Non disponible',activityEmpty:'Aucune connexion enregistrée sur les 30 derniers jours.',exportActivity:'Exporter l’historique',exportActivityProgress:'Préparation de l’export…',showAccounts:'Afficher les comptes',hideAccounts:'Masquer les comptes',neighborAccess:'Accès voisins',teamAccounts:'Comptes équipe',displayName:'Nom affiché',saveName:'Enregistrer le nom',nameMissing:'Nom à renseigner',neighborDefault:'Voisin',role:'Rôle',technician:'Technicien',administrator:'Administrateur',neighborCode:'Code voisin',changeAccessCode:'Changer mon code d’accès',currentCode:'Code actuel',newCode:'Nouveau code',confirmCode:'Confirmer le nouveau code',saveCode:'Enregistrer le nouveau code',codesDoNotMatch:'Les deux nouveaux codes ne correspondent pas.',codeChanged:'Votre code d’accès a été modifié.',currentCodeIncorrect:'Le code actuel est incorrect.',temporaryPassword:'Mot de passe temporaire',createReset:'Créer / réinitialiser',editAccount:'Modifier',saveChanges:'Valider les modifications',cancelEdit:'Annuler',recentReports:'Signalements récents',allStatuses:'Tous les statuts',statusOpen:'À traiter',statusProgress:'En cours',statusResolved:'Résolu',statusLabel:'Statut',createdBy:'Créé par',exchanges:'Échanges',noComments:'Aucun commentaire.',commentPlaceholder:'Ajouter un commentaire ou le compte-rendu d’intervention…',commentNotFound:'Commentaire introuvable.',commentEmpty:'Le commentaire ne peut pas être vide.',editComment:'Modifier',deleteComment:'Supprimer',confirmDeleteComment:'Supprimer ce commentaire et ses photos associées ?',publish:'Publier',updateStatus:'Mettre à jour',commentsCount:'{{count}} commentaire(s)',reportedBy:'Signalé par {{name}}',emptyTickets:'Aucun signalement dans cette liste.',accountNeighbor:'Voisin',accountStaff:'Équipe',disabled:'désactivé',enable:'Réactiver',disable:'Désactiver',identityNeighbor:'{{name}} · appartement {{apartment}}, immeuble {{building}}',identityStaff:'Connecté : {{name}} · {{role}}',setupError:'Le service doit être déployé et relié à cette page avant de pouvoir se connecter.',networkError:'Connexion impossible. Vérifiez votre connexion Internet.',requestFailed:'La demande a échoué (erreur {{status}}).',invalidOrigin:'Cette origine n’est pas autorisée.',invalidRequest:'Requête invalide.',neighborFieldsRequired:'Immeuble, appartement, nom affiché et code d’au moins 6 caractères requis.',tooManyAttempts:'Trop de tentatives. Réessayez dans 15 minutes.',invalidNeighborLogin:'Immeuble, appartement ou code incorrect.',invalidStaffLogin:'Identifiant ou mot de passe incorrect.',sessionExpired:'Session expirée. Reconnectez-vous.',loginRequired:'Connectez-vous pour continuer.',ticketFieldsRequired:'Le sujet, la description, l’immeuble et l’appartement sont requis.',invalidCategory:'Catégorie invalide.',ticketNotFound:'Signalement introuvable.',staffOnlyComment:'Seule l’équipe technique ou l’administration peut commenter.',commentRequired:'Ajoutez un commentaire ou une photo.',staffOnlyStatus:'Seule l’équipe technique ou l’administration peut modifier le statut.',invalidStatus:'Statut invalide.',photoNotFound:'Photo introuvable.',photoReadError:'Lecture de la photo impossible.',codeTooShort:'Le code voisin doit contenir au moins 6 caractères.',staffFieldsRequired:'Identifiant, nom, rôle et mot de passe de 12 caractères minimum requis.',invalidAccountType:'Type de compte invalide.',cannotDisableSelf:'Impossible de désactiver votre propre compte.',routeNotFound:'Page introuvable.',serverError:'Erreur interne du service.',maxFourPhotos:'Choisissez au maximum 4 photos.',imagesOnly:'Les pièces jointes doivent être des images.',sourceTooLarge:'Chaque image d’origine doit faire moins de 20 Mo.',compressedTooLarge:'Une image reste trop volumineuse après compression.',imageReadError:'Lecture d’image impossible.',secureUploadError:'Échec du stockage sécurisé de la photo.',invalidPhoto:'Photo invalide ou supérieure à 350 Ko.',photoSizeMismatch:'Taille de photo incohérente.'
    },
    en: {
      enableNotifications:'Enable notifications',disableNotifications:'Disable notifications',notificationsUnsupported:'Notifications are unavailable in this browser.',notificationsDenied:'Notification permission was denied.',notificationsError:'Could not enable notifications.',headerTitle:'Issue reports and maintenance updates',languageLabel:'Language',logout:'Log out',residenceSpace:'RESIDENT PORTAL',loginTitle:'Track an issue',loginIntro:'Residents, Quality and Community: use the access code for your apartment. Administrators: sign in with your account.',neighbor:'Resident',teamAdmin:'Admin',building:'Building',apartment:'Apartment',phoneNumber:'Phone / WhatsApp',apartmentCode:'Apartment access code',sixChars:'At least 6 characters.',username:'Username',password:'Password',signIn:'Sign in',trackingSpace:'RESIDENT PORTAL',appTitle:'Maintenance and issue reports',newReport:'New report',incidentLocation:'Report location',chooseLocation:'Choose a location…',myBuildingApartment:'Building / Apartment',residenceCommonArea:'Common area / Residence',locationRequired:'Choose where this report applies.',close:'Close',onBehalfBuilding:'Building',onBehalfApartment:'Apartment',subject:'Subject',subjectPlaceholder:'For example: leak in the lobby',category:'Category',plumbing:'Plumbing',electricity:'Electrical',elevator:'Elevator',cleanliness:'Cleaning',landscaping:'Landscaping',security:'Security',other:'Other',description:'Description',descriptionPlaceholder:'Describe the issue and where it is…',photos:'Photos',autoCompress:'Images are compressed before upload',photoHint:'Up to 4 photos, 1600 px and 350 KB each (WebP).',submitReport:'Submit report',administration:'ADMINISTRATION',manageAccess:'Manage access',activityTab:'Connections',activityTitle:'Connection activity',activityPrivacyNotice:'City and country are estimated by Cloudflare. No IP address is stored. History is kept for 30 days.',account:'Account',city:'City',country:'Country',connectionLocation:'City / country',lastConnection:'Signed in',lastActivity:'Last activity',connectionStatus:'Status',active:'Active',inactive:'Inactive',unknownLocation:'Unavailable',activityEmpty:'No connections recorded in the last 30 days.',exportActivity:'Export history',exportActivityProgress:'Preparing export…',showAccounts:'Show accounts',hideAccounts:'Hide accounts',neighborAccess:'Resident access',teamAccounts:'Staff accounts',displayName:'Display name',saveName:'Save name',nameMissing:'Name required',neighborDefault:'Resident',role:'Role',technician:'Technician',administrator:'Administrator',neighborCode:'Resident code',changeAccessCode:'Change my access code',currentCode:'Current code',newCode:'New code',confirmCode:'Confirm new code',saveCode:'Save new code',codesDoNotMatch:'The new codes do not match.',codeChanged:'Your access code has been changed.',currentCodeIncorrect:'The current code is incorrect.',temporaryPassword:'Temporary password',createReset:'Create / reset',editAccount:'Edit',saveChanges:'Save changes',cancelEdit:'Cancel',recentReports:'Recent reports',allStatuses:'All statuses',statusOpen:'Open',statusProgress:'In progress',statusResolved:'Resolved',statusLabel:'Status',createdBy:'Created by',exchanges:'Updates',noComments:'No comments yet.',commentPlaceholder:'Add a comment or work update…',commentNotFound:'Comment not found.',commentEmpty:'A comment cannot be empty.',editComment:'Edit',deleteComment:'Delete',confirmDeleteComment:'Delete this comment and its attached photos?',publish:'Post',updateStatus:'Update status',commentsCount:'{{count}} comment(s)',reportedBy:'Reported by {{name}}',emptyTickets:'No reports in this list.',accountNeighbor:'Resident',accountStaff:'Staff',disabled:'disabled',enable:'Enable',disable:'Disable',identityNeighbor:'{{name}} · apartment {{apartment}}, building {{building}}',identityStaff:'Signed in: {{name}} · {{role}}',setupError:'The service must be deployed and connected to this page before you can sign in.',networkError:'Could not connect. Check your Internet connection.',requestFailed:'The request failed (error {{status}}).',invalidOrigin:'This origin is not allowed.',invalidRequest:'Invalid request.',neighborFieldsRequired:'Building, apartment, display name and an access code of at least 6 characters are required.',tooManyAttempts:'Too many attempts. Try again in 15 minutes.',invalidNeighborLogin:'Incorrect building, apartment or access code.',invalidStaffLogin:'Incorrect username or password.',sessionExpired:'Your session has expired. Please sign in again.',loginRequired:'Please sign in to continue.',ticketFieldsRequired:'Subject, description, building and apartment are required.',invalidCategory:'Invalid category.',ticketNotFound:'Report not found.',staffOnlyComment:'Only maintenance staff or an administrator can comment.',commentRequired:'Add a comment or a photo.',staffOnlyStatus:'Only maintenance staff or an administrator can change the status.',invalidStatus:'Invalid status.',photoNotFound:'Photo not found.',photoReadError:'Could not load the photo.',codeTooShort:'The resident code must contain at least 6 characters.',staffFieldsRequired:'A username, name, role and password of at least 12 characters are required.',invalidAccountType:'Invalid account type.',cannotDisableSelf:'You cannot disable your own account.',routeNotFound:'Page not found.',serverError:'The service encountered an error.',maxFourPhotos:'Choose no more than 4 photos.',imagesOnly:'Attachments must be images.',sourceTooLarge:'Each original image must be under 20 MB.',compressedTooLarge:'An image is still too large after compression.',imageReadError:'Could not read the image.',secureUploadError:'Secure photo storage failed.',invalidPhoto:'Invalid photo or larger than 350 KB.',photoSizeMismatch:'Photo size does not match.'
    },
    ar: {enableNotifications:'تفعيل الإشعارات',disableNotifications:'إيقاف الإشعارات',notificationsUnsupported:'الإشعارات غير متاحة في هذا المتصفح.',notificationsDenied:'تم رفض إذن الإشعارات.',notificationsError:'تعذر تفعيل الإشعارات.',
      headerTitle:'التبليغات وتتبع الأشغال',languageLabel:'اللغة',logout:'تسجيل الخروج',residenceSpace:'فضاء الإقامة',loginTitle:'تتبّع مشكلة',loginIntro:'السكان وخدمة الجودة وCommunity: استخدموا رمز الشقة. الإدارة: سجّلوا الدخول بحسابكم.',neighbor:'ساكن',teamAdmin:'Community / الإدارة',building:'العمارة',apartment:'الشقة',phoneNumber:'الهاتف / واتساب',apartmentCode:'رمز دخول الشقة',sixChars:'6 أحرف على الأقل.',username:'اسم المستخدم',password:'كلمة المرور',signIn:'تسجيل الدخول',trackingSpace:'فضاء التتبع',appTitle:'الأشغال والتبليغات',newReport:'تبليغ جديد',incidentLocation:'موقع التبليغ',chooseLocation:'اختاروا الموقع…',myBuildingApartment:'العمارة / الشقة',residenceCommonArea:'الأجزاء المشتركة / الإقامة',locationRequired:'يرجى اختيار موقع التبليغ.',close:'إغلاق',onBehalfBuilding:'العمارة المعنية',onBehalfApartment:'الشقة المعنية',subject:'الموضوع',subjectPlaceholder:'مثال: تسرب ماء في مدخل العمارة',category:'الفئة',plumbing:'السباكة',electricity:'الكهرباء',elevator:'المصعد',cleanliness:'النظافة',landscaping:'المساحات الخضراء',security:'السلامة',other:'أخرى',description:'الوصف',descriptionPlaceholder:'صفوا المشكلة وموقعها…',photos:'الصور',autoCompress:'تُضغط الصور تلقائياً قبل الإرسال',photoHint:'حتى 4 صور، بدقة 1600 بكسل وبحجم 350 كيلوبايت لكل صورة (WebP).',submitReport:'إرسال التبليغ',administration:'الإدارة',manageAccess:'إدارة الحسابات',activityTab:'الاتصالات',activityTitle:'نشاط تسجيل الدخول',activityPrivacyNotice:'تقدّر Cloudflare المدينة والبلد. لا يُحفظ عنوان IP، ويُحتفظ بالسجل لمدة 30 يوماً.',account:'الحساب',city:'المدينة',country:'البلد',connectionLocation:'المدينة / البلد',lastConnection:'تسجيل الدخول',lastActivity:'آخر نشاط',connectionStatus:'الحالة',active:'نشط',inactive:'غير نشط',unknownLocation:'غير متاح',activityEmpty:'لا توجد اتصالات مسجلة خلال آخر 30 يوماً.',exportActivity:'تصدير السجل',exportActivityProgress:'جارٍ تجهيز التصدير…',showAccounts:'عرض الحسابات',hideAccounts:'إخفاء الحسابات',neighborAccess:'حسابات السكان',teamAccounts:'حسابات الفريق',displayName:'الاسم الظاهر',saveName:'حفظ الاسم',nameMissing:'الاسم مطلوب',neighborDefault:'ساكن',role:'الدور',technician:'تقني',administrator:'مدير',neighborCode:'رمز الساكن',changeAccessCode:'تغيير رمز الدخول',currentCode:'الرمز الحالي',newCode:'الرمز الجديد',confirmCode:'تأكيد الرمز الجديد',saveCode:'حفظ الرمز الجديد',codesDoNotMatch:'الرمزان الجديدان غير متطابقين.',codeChanged:'تم تغيير رمز الدخول.',currentCodeIncorrect:'الرمز الحالي غير صحيح.',temporaryPassword:'كلمة مرور مؤقتة',createReset:'إنشاء / إعادة ضبط',editAccount:'تعديل',saveChanges:'حفظ التعديلات',cancelEdit:'إلغاء',recentReports:'أحدث التبليغات',allStatuses:'كل الحالات',statusOpen:'مفتوح',statusProgress:'قيد الإنجاز',statusResolved:'تم الحل',statusLabel:'الحالة',createdBy:'أنشأه',exchanges:'المتابعة',noComments:'لا توجد تعليقات بعد.',commentPlaceholder:'أضيفوا تعليقاً أو تقرير التدخل…',commentNotFound:'التعليق غير موجود.',commentEmpty:'لا يمكن أن يكون التعليق فارغاً.',editComment:'تعديل',deleteComment:'حذف',confirmDeleteComment:'هل تريد حذف هذا التعليق والصور المرتبطة به؟',publish:'نشر',updateStatus:'تحديث الحالة',commentsCount:'{{count}} تعليق',reportedBy:'أبلغ عنه {{name}}',emptyTickets:'لا توجد تبليغات في هذه القائمة.',accountNeighbor:'ساكن',accountStaff:'الفريق',disabled:'معطّل',enable:'إعادة التفعيل',disable:'تعطيل',identityNeighbor:'{{name}} · الشقة {{apartment}}، العمارة {{building}}',identityStaff:'تم تسجيل الدخول: {{name}} · {{role}}',setupError:'يجب نشر الخدمة وربطها بهذه الصفحة قبل تسجيل الدخول.',networkError:'تعذّر الاتصال. تحققوا من اتصال الإنترنت.',requestFailed:'تعذّر إتمام الطلب (الخطأ {{status}}).',invalidOrigin:'هذا المصدر غير مسموح به.',invalidRequest:'الطلب غير صالح.',neighborFieldsRequired:'العمارة والشقة والاسم الظاهر ورمز دخول من 6 أحرف على الأقل مطلوبة.',tooManyAttempts:'محاولات كثيرة. أعيدوا المحاولة بعد 15 دقيقة.',invalidNeighborLogin:'العمارة أو الشقة أو رمز الدخول غير صحيح.',invalidStaffLogin:'اسم المستخدم أو كلمة المرور غير صحيحة.',sessionExpired:'انتهت الجلسة. سجّلوا الدخول من جديد.',loginRequired:'يرجى تسجيل الدخول للمتابعة.',ticketFieldsRequired:'الموضوع والوصف والعمارة والشقة مطلوبة.',invalidCategory:'الفئة غير صالحة.',ticketNotFound:'التبليغ غير موجود.',staffOnlyComment:'يمكن للفريق التقني أو الإدارة فقط إضافة تعليق.',commentRequired:'أضيفوا تعليقاً أو صورة.',staffOnlyStatus:'يمكن للفريق التقني أو الإدارة فقط تغيير الحالة.',invalidStatus:'الحالة غير صالحة.',photoNotFound:'الصورة غير موجودة.',photoReadError:'تعذّر تحميل الصورة.',codeTooShort:'يجب أن يتكوّن رمز الساكن من 6 أحرف على الأقل.',staffFieldsRequired:'اسم المستخدم والاسم والدور وكلمة مرور من 12 حرفاً على الأقل مطلوبة.',invalidAccountType:'نوع الحساب غير صالح.',cannotDisableSelf:'لا يمكن تعطيل حسابك الخاص.',routeNotFound:'الصفحة غير موجودة.',serverError:'حدث خطأ في الخدمة.',maxFourPhotos:'اختاروا 4 صور كحد أقصى.',imagesOnly:'يجب أن تكون المرفقات صوراً.',sourceTooLarge:'يجب ألا يتجاوز حجم الصورة الأصلية 20 ميغابايت.',compressedTooLarge:'ما زال حجم إحدى الصور كبيراً بعد الضغط.',imageReadError:'تعذّرت قراءة الصورة.',secureUploadError:'تعذّر حفظ الصورة بشكل آمن.',invalidPhoto:'الصورة غير صالحة أو يتجاوز حجمها 350 كيلوبايت.',photoSizeMismatch:'حجم الصورة غير متطابق.'
    }
  };


  Object.assign(messages.fr,{accountSearch:'Rechercher dans les comptes',searchAction:'Rechercher',accountSearchPlaceholder:'Nom, immeuble, appartement, téléphone, identifiant, rôle…',accountSearchEmpty:'Aucun compte ne correspond à cette recherche.'});
  Object.assign(messages.en,{accountSearch:'Search accounts',searchAction:'Search',accountSearchPlaceholder:'Name, building, apartment, phone, username, role…',accountSearchEmpty:'No accounts match this search.'});
  Object.assign(messages.ar,{accountSearch:'البحث في الحسابات',searchAction:'بحث',accountSearchPlaceholder:'الاسم، العمارة، الشقة، الهاتف، اسم المستخدم، الدور…',accountSearchEmpty:'لا توجد حسابات تطابق هذا البحث.'});
  Object.assign(messages.fr,{previousPage:'Précédent',nextPage:'Suivant',pageOf:'Page {{page}} sur {{total}}'});
  Object.assign(messages.en,{previousPage:'Previous',nextPage:'Next',pageOf:'Page {{page}} of {{total}}'});
  Object.assign(messages.ar,{previousPage:'السابق',nextPage:'التالي',pageOf:'الصفحة {{page}} من {{total}}'});
  Object.assign(messages.fr,{connectionDetails:'Détails',moreDetails:'Plus de détails'});
  Object.assign(messages.en,{connectionDetails:'Details',moreDetails:'More details'});
  Object.assign(messages.ar,{connectionDetails:'التفاصيل',moreDetails:'مزيد من التفاصيل'});
  Object.assign(messages.fr,{viewList:'Liste',viewCards:'Cartes'});
  Object.assign(messages.en,{viewList:'List',viewCards:'Cards'});
  Object.assign(messages.ar,{viewList:'قائمة',viewCards:'بطاقات'});
  Object.assign(messages.fr,{statusConfigTab:'Statuts',statusConfigTitle:'Configuration des statuts',addStatus:'Ajouter un statut',statusConfigHint:'Chaque statut est rattaché à une étape du workflow. Seul l’admin peut rouvrir un incident clôturé.',statusCode:'Identifiant',workflowStage:'Étape du workflow',statusFrench:'Libellé français',statusEnglish:'Libellé anglais',statusArabic:'Libellé arabe',statusColor:'Couleur',displayOrder:'Ordre d’affichage',allowedRoles:'Rôles autorisés à appliquer ce statut',statusEnabled:'Statut actif',statusSaved:'Configuration enregistrée.',statusEdit:'Modifier',statusNew:'Nouveau statut'});
  Object.assign(messages.en,{statusConfigTab:'Statuses',statusConfigTitle:'Status configuration',addStatus:'Add status',statusConfigHint:'Each display status belongs to a workflow stage. Only admins can reopen a closed incident.',statusCode:'Identifier',workflowStage:'Workflow stage',statusFrench:'French label',statusEnglish:'English label',statusArabic:'Arabic label',statusColor:'Color',displayOrder:'Display order',allowedRoles:'Roles allowed to apply this status',statusEnabled:'Status enabled',statusSaved:'Configuration saved.',statusEdit:'Edit',statusNew:'New status'});
  Object.assign(messages.ar,{statusConfigTab:'الحالات',statusConfigTitle:'إعداد الحالات',addStatus:'إضافة حالة',statusConfigHint:'ترتبط كل حالة بمرحلة من سير العمل. المدير فقط يمكنه إعادة فتح التبليغ المغلق.',statusCode:'المعرّف',workflowStage:'مرحلة سير العمل',statusFrench:'التسمية بالفرنسية',statusEnglish:'التسمية بالإنجليزية',statusArabic:'التسمية بالعربية',statusColor:'اللون',displayOrder:'ترتيب العرض',allowedRoles:'الأدوار المسموح لها بتطبيق هذه الحالة',statusEnabled:'الحالة مفعلة',statusSaved:'تم حفظ الإعدادات.',statusEdit:'تعديل',statusNew:'حالة جديدة'});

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
    'Commentaire introuvable.':'commentNotFound',
    'Vous ne pouvez pas commenter ce signalement.':'staffOnlyComment',
    'Le commentaire ne peut pas être vide.':'commentEmpty',
    'Seule l’équipe Community ou l’administration peut commenter.':'staffOnlyComment',
    'Seule l’équipe technique, Community, le Service qualité ou l’administration peut commenter.':'staffOnlyComment',
    'Ajoutez un commentaire ou une photo.':'commentRequired',
    'Seule l’équipe Community ou l’administration peut modifier le statut.':'staffOnlyStatus',
    'Seule l’équipe technique, Community, le Service qualité ou l’administration peut modifier le statut.':'staffOnlyStatus',
    'Statut invalide.':'invalidStatus',
    'Photo introuvable.':'photoNotFound',
    'Lecture de la photo impossible.':'photoReadError',
    'Le code voisin doit contenir au moins 6 caractères.':'codeTooShort',
    'Le code actuel est incorrect.':'currentCodeIncorrect',
    'Choisissez l’emplacement du signalement.':'locationRequired',
    'Identifiant, nom, rôle et mot de passe de 12 caractères minimum requis.':'staffFieldsRequired',
    'Type de compte invalide.':'invalidAccountType',
    'Impossible de désactiver votre propre compte.':'cannotDisableSelf',
    'Route introuvable.':'routeNotFound',
    'Erreur interne du service.':'serverError',
    'Maximum 4 photos par envoi.':'maxFourPhotos',
    'Photo invalide ou supérieure à 350 Ko.':'invalidPhoto',
    'Taille de photo incohérente.':'photoSizeMismatch',
    'Échec du stockage sécurisé de la photo.':'secureUploadError',
    'Cette action est réservée au profil Community.':'qualityOnly',
    'Cette action est réservée au Service qualité ou à Community.':'qualityOnly',
    'Décision de résolution invalide.':'invalidResolutionDecision',
    'Un commentaire est requis si le problème persiste.':'persistenceCommentRequired',
    'Seul l’administrateur peut rouvrir un incident clôturé.':'adminReopenOnly'
  };
  const categoryKeys = {'Plomberie':'plumbing','Électricité':'electricity','Ascenseur':'elevator','Propreté':'cleanliness','Espaces verts':'landscaping','Sécurité':'security','Autre':'other'};
  const roleKeys = {neighbor:'neighbor',community:'community',quality:'quality',technician:'technician',admin:'administrator'};
  const statusKeys = {open:'statusOpen',in_progress:'statusProgress',resolved:'statusResolved'};
  const resolutionReviewKey = ticket => ticket.resolution_review === 'confirmed' ? 'reviewConfirmed' : ticket.resolution_review === 'rejected' ? 'reviewRejected' : ticket.status === 'resolved' ? 'reviewPending' : 'reviewNotDone';
  messages.fr.neighborCommunityLogin = 'Voisin / Service qualité / Community';
  messages.en.neighborCommunityLogin = 'Resident / Quality / Community';
  messages.ar.neighborCommunityLogin = 'ساكن / الجودة / Community';
  messages.fr.communityAccount = 'Compte Community';
  messages.en.communityAccount = 'Community account';
  messages.ar.communityAccount = 'حساب Community';
  messages.fr.residentService = 'Service du voisin';
  messages.en.residentService = 'Resident service';
  messages.ar.residentService = 'خدمة الساكن';
  messages.fr.serviceProfilesHint = 'La liste pourra être étendue avec de nouveaux services.';
  messages.en.serviceProfilesHint = 'More services can be added to this list later.';
  messages.ar.serviceProfilesHint = 'يمكن إضافة خدمات أخرى إلى هذه القائمة لاحقاً.';
  messages.fr.staffPasswordHint = '12 caractères minimum.';
  messages.en.staffPasswordHint = 'At least 12 characters.';
  messages.ar.staffPasswordHint = '12 حرفاً على الأقل.';
  messages.fr.emptyAccounts = 'Aucun compte créé.';
  messages.en.emptyAccounts = 'No accounts created yet.';
  messages.ar.emptyAccounts = 'لم يتم إنشاء أي حساب بعد.';
  messages.fr.exportAccounts = 'Exporter les comptes (.xlsx)';
  messages.en.exportAccounts = 'Export accounts (.xlsx)';
  messages.ar.exportAccounts = 'تصدير الحسابات (.xlsx)';
  messages.fr.accountType = 'Type de compte';
  messages.en.accountType = 'Account type';
  messages.ar.accountType = 'نوع الحساب';
  messages.fr.enabledStatus = 'Actif';
  messages.en.enabledStatus = 'Active';
  messages.ar.enabledStatus = 'نشط';
  messages.fr.accountsSheet = 'Comptes';
  messages.en.accountsSheet = 'Accounts';
  messages.ar.accountsSheet = 'الحسابات';
  messages.fr.staffOnlyComment = 'Vous pouvez commenter vos signalements. Les équipes peuvent commenter tous les incidents accessibles.';
  messages.en.staffOnlyComment = 'You can comment on your own reports. Staff teams can comment on all accessible incidents.';
  messages.ar.staffOnlyComment = 'يمكنك التعليق على بلاغاتك، ويمكن للفريق إضافة تعليق على جميع البلاغات المتاحة.';
  messages.fr.staffOnlyStatus = 'L’équipe technique, Community, le Service qualité et l’administration peuvent modifier le statut.';
  messages.en.staffOnlyStatus = 'Technicians, Community, Quality and administrators can change the status.';
  messages.ar.staffOnlyStatus = 'يمكن للتقنيين وCommunity وخدمة الجودة والإدارة تغيير الحالة.';
  messages.fr.saveUpdate = 'Publier la mise à jour';
  messages.en.saveUpdate = 'Publish update';
  messages.ar.saveUpdate = 'نشر التحديث';
  messages.fr.qualityOnly = 'Cette action est réservée au Service qualité ou à Community.';
  messages.en.qualityOnly = 'This action is reserved for Quality or Community.';
  messages.ar.qualityOnly = 'هذا الإجراء مخصص لخدمة الجودة أو Community.';
  messages.fr.invalidResolutionDecision = 'Choisissez une décision de résolution valide.';
  messages.en.invalidResolutionDecision = 'Choose a valid resolution decision.';
  messages.ar.invalidResolutionDecision = 'يرجى اختيار قرار صالح بشأن الحل.';
  messages.fr.persistenceCommentRequired = 'Ajoutez un commentaire pour signaler que le problème persiste.';
  messages.en.persistenceCommentRequired = 'Add a comment to report that the problem persists.';
  messages.ar.persistenceCommentRequired = 'أضيفوا تعليقاً للإبلاغ عن استمرار المشكلة.';
  messages.fr.adminReopenOnly = 'Seul l’administrateur peut rouvrir un incident clôturé.';
  messages.en.adminReopenOnly = 'Only an administrator can reopen a closed incident.';
  messages.ar.adminReopenOnly = 'يمكن للمدير فقط إعادة فتح بلاغ مغلق.';
  messages.fr.quality = 'Service qualité';
  messages.fr.community = 'Community';
  messages.en.quality = 'Quality service';
  messages.en.community = 'Community';
  messages.ar.quality = 'خدمة الجودة';
  messages.ar.community = 'Community';
  messages.fr.qualityAccount = 'Compte Service qualité';
  messages.en.qualityAccount = 'Quality service account';
  messages.ar.qualityAccount = 'حساب خدمة الجودة';
  messages.fr.resolutionReview = 'Vérification de la résolution';
  messages.en.resolutionReview = 'Resolution review';
  messages.ar.resolutionReview = 'التحقق من الحل';
  messages.fr.reviewPending = 'En attente de vérification';
  messages.en.reviewPending = 'Awaiting review';
  messages.ar.reviewPending = 'بانتظار التحقق';
  messages.fr.reviewNotDone = 'Aucune vérification enregistrée';
  messages.en.reviewNotDone = 'No review recorded';
  messages.ar.reviewNotDone = 'لم يتم تسجيل مراجعة';
  messages.fr.reviewConfirmed = 'Résolution confirmée';
  messages.en.reviewConfirmed = 'Resolution confirmed';
  messages.ar.reviewConfirmed = 'تم تأكيد الحل';
  messages.fr.reviewRejected = 'Le problème persiste';
  messages.en.reviewRejected = 'The problem persists';
  messages.ar.reviewRejected = 'المشكلة ما زالت قائمة';
  messages.fr.confirmResolution = 'Confirmer la résolution';
  messages.en.confirmResolution = 'Confirm resolution';
  messages.ar.confirmResolution = 'تأكيد الحل';
  messages.fr.problemPersists = 'Le problème persiste';
  messages.en.problemPersists = 'The problem persists';
  messages.ar.problemPersists = 'المشكلة ما زالت قائمة';
  messages.fr.reviewCommentPlaceholder = 'Commentaire (obligatoire si le problème persiste)';
  messages.en.reviewCommentPlaceholder = 'Comment (required if the problem persists)';
  messages.ar.reviewCommentPlaceholder = 'تعليق (إلزامي إذا استمرت المشكلة)';
  messages.fr.reopenTicket = 'Signaler que le problème persiste';
  messages.en.reopenTicket = 'Report that the problem persists';
  messages.ar.reopenTicket = 'الإبلاغ عن استمرار المشكلة';
  messages.fr.reviewActionError = 'Impossible d’enregistrer la vérification.';
  messages.en.reviewActionError = 'Could not save the review.';
  messages.ar.reviewActionError = 'تعذّر حفظ المراجعة.';
  messages.fr.editTicket = 'Modifier le signalement';
  messages.en.editTicket = 'Edit report';
  messages.ar.editTicket = 'تعديل التبليغ';
  messages.fr.deleteTicket = 'Supprimer le signalement';
  messages.en.deleteTicket = 'Delete report';
  messages.ar.deleteTicket = 'حذف التبليغ';
  messages.fr.saveTicket = 'Enregistrer les modifications';
  messages.en.saveTicket = 'Save changes';
  messages.ar.saveTicket = 'حفظ التعديلات';
  messages.fr.confirmDeleteTicket = 'Supprimer définitivement « {{title}} » et ses photos ? Cette action est irréversible.';
  messages.en.confirmDeleteTicket = 'Permanently delete “{{title}}” and its photos? This cannot be undone.';
  messages.ar.confirmDeleteTicket = 'هل تريد حذف «{{title}}» وصوره نهائياً؟ لا يمكن التراجع عن ذلك.';
  messages.fr.exportExcel = 'Exporter Excel (.xlsx)';
  messages.en.exportExcel = 'Export Excel (.xlsx)';
  messages.ar.exportExcel = 'تصدير Excel (.xlsx)';
  messages.fr.exportError = 'Impossible de générer l’export.';
  messages.en.exportError = 'Could not create the export.';
  messages.ar.exportError = 'تعذّر إنشاء ملف التصدير.';
  messages.fr.exportProgress = 'Préparation du classeur…';
  messages.en.exportProgress = 'Preparing workbook…';
  messages.ar.exportProgress = 'جارٍ إعداد ملف Excel…';
  messages.fr.exportReportsSheet = 'Signalements';
  messages.en.exportReportsSheet = 'Reports';
  messages.ar.exportReportsSheet = 'التبليغات';
  messages.fr.exportPhotosSheet = 'Photos';
  messages.en.exportPhotosSheet = 'Photos';
  messages.ar.exportPhotosSheet = 'الصور';
  messages.fr.excelReference = 'Référence';
  messages.en.excelReference = 'Reference';
  messages.ar.excelReference = 'المرجع';
  messages.fr.excelLocation = 'Emplacement';
  messages.en.excelLocation = 'Location';
  messages.ar.excelLocation = 'الموقع';
  messages.fr.excelCreated = 'Créé le';
  messages.en.excelCreated = 'Created';
  messages.ar.excelCreated = 'تاريخ الإنشاء';
  messages.fr.excelUpdated = 'Dernière mise à jour';
  messages.en.excelUpdated = 'Last updated';
  messages.ar.excelUpdated = 'آخر تحديث';
  messages.fr.excelResolved = 'Résolu le';
  messages.en.excelResolved = 'Resolved';
  messages.ar.excelResolved = 'تاريخ الحل';
  messages.fr.excelInterventions = 'Historique des interventions';
  messages.en.excelInterventions = 'Intervention history';
  messages.ar.excelInterventions = 'سجل التدخلات';
  messages.fr.excelPhotoCount = 'Nombre de photos';
  messages.en.excelPhotoCount = 'Photo count';
  messages.ar.excelPhotoCount = 'عدد الصور';
  messages.fr.excelTicket = 'Signalement';
  messages.en.excelTicket = 'Report';
  messages.ar.excelTicket = 'التبليغ';
  messages.fr.excelContext = 'Type de photo';
  messages.en.excelContext = 'Photo type';
  messages.ar.excelContext = 'نوع الصورة';
  messages.fr.excelAuthor = 'Ajoutée par';
  messages.en.excelAuthor = 'Added by';
  messages.ar.excelAuthor = 'أضافها';
  messages.fr.excelDate = 'Date';
  messages.en.excelDate = 'Date';
  messages.ar.excelDate = 'التاريخ';
  messages.fr.excelPhoto = 'Photo intégrée';
  messages.en.excelPhoto = 'Embedded photo';
  messages.ar.excelPhoto = 'صورة مرفقة';
  messages.fr.photoTicket = 'Signalement';
  messages.en.photoTicket = 'Report';
  messages.ar.photoTicket = 'التبليغ';
  messages.fr.photoIntervention = 'Intervention';
  messages.en.photoIntervention = 'Intervention';
  messages.ar.photoIntervention = 'التدخل';
  messages.fr.photoUnavailable = 'Image indisponible';
  messages.en.photoUnavailable = 'Image unavailable';
  messages.ar.photoUnavailable = 'الصورة غير متاحة';
  messages.fr.takePhoto = 'Prendre une photo';
  messages.en.takePhoto = 'Take a photo';
  messages.ar.takePhoto = 'التقاط صورة';
  messages.fr.choosePhoto = 'Choisir une photo';
  messages.en.choosePhoto = 'Choose a photo';
  messages.ar.choosePhoto = 'اختيار صورة';
  messages.fr.selectedPhotos = '{{count}} photo(s) sélectionnée(s)';
  messages.en.selectedPhotos = '{{count}} photo(s) selected';
  messages.ar.selectedPhotos = 'الصور المحددة: {{count}}';
  messages.fr.commonAreas = 'Parties communes';
  messages.en.commonAreas = 'Common areas';
  messages.ar.commonAreas = 'الأجزاء المشتركة';
  messages.fr.enlargePhoto = 'Agrandir la photo';
  messages.en.enlargePhoto = 'Enlarge photo';
  messages.ar.enlargePhoto = 'تكبير الصورة';
  messages.fr.photoLightbox = 'Photo agrandie';
  messages.en.photoLightbox = 'Enlarged photo';
  messages.ar.photoLightbox = 'صورة مكبرة';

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
    document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = dashboardText[state.lang]?.[el.dataset.i18n] || t(el.dataset.i18n); });
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => { el.placeholder = t(el.dataset.i18nPlaceholder); });
    document.querySelectorAll('[data-i18n-aria]').forEach(el => { el.setAttribute('aria-label', t(el.dataset.i18nAria)); });
    $('languageSelect').setAttribute('aria-label', t('languageLabel'));
    $('statusFilter').setAttribute('aria-label', t('statusLabel'));
    $('accessCode').minLength = 6;
    $('accountSecret').minLength = state.accountType === 'staff' ? 12 : 6;
      $('neighborCodePanel').classList.toggle('hidden', !['neighbor','quality','community'].includes(state.user?.role));
    updateAccountFormLanguage();
    if (state.user) {
      renderIdentity();
      renderStatusFilter();
      renderTickets();
      if (state.user.role === 'admin' && state.adminView === 'dashboard') renderDashboard();
      if (state.user.role === 'admin' && state.adminView === 'accounts') loadAccounts();
      if (state.user.role === 'admin' && state.adminView === 'activity') loadLoginActivity();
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

  $('neighborCodeForm').addEventListener('submit', async event => {
    event.preventDefault();
    $('neighborCodeError').textContent = '';
    $('neighborCodeSuccess').textContent = '';
    const newCode = $('newAccessCode').value;
    if (newCode !== $('confirmAccessCode').value) {
      $('neighborCodeError').textContent = t('codesDoNotMatch');
      return;
    }
    const button = event.submitter;
    button.disabled = true;
    try {
      await api('/api/auth/neighbor/code', {method:'POST', body:JSON.stringify({current_code:$('currentAccessCode').value,new_code:newCode})});
      event.target.reset();
      $('neighborCodeSuccess').textContent = t('codeChanged');
    } catch (error) { $('neighborCodeError').textContent = error.message; }
    finally { button.disabled = false; }
  });

  function updatePushButton(enabled) {
    const button=$('pushToggle');if(!button)return;
    button.textContent=t(enabled?'disableNotifications':'enableNotifications');
    button.dataset.i18n=enabled?'disableNotifications':'enableNotifications';
    button.setAttribute('aria-pressed',String(enabled));
  }
  async function refreshPushButton(){
    if(!('serviceWorker' in navigator)||!('PushManager' in window)||!('Notification' in window)){ $('pushToggle').disabled=true;$('pushToggle').textContent=t('notificationsUnsupported');return; }
    try{const reg=await navigator.serviceWorker.getRegistration(new URL('.',location.href));updatePushButton(Boolean(await reg?.pushManager.getSubscription()));}catch{updatePushButton(false)}
  }
  $('pushToggle').addEventListener('click',async()=>{
    const button=$('pushToggle');button.disabled=true;
    try{
      if(!('serviceWorker' in navigator)||!('PushManager' in window)||!('Notification' in window))throw new Error(t('notificationsUnsupported'));
      const permission=Notification.permission==='granted'?'granted':await Notification.requestPermission();if(permission!=='granted')throw new Error(t('notificationsDenied'));
      const reg=await navigator.serviceWorker.register('./sw.js');await navigator.serviceWorker.ready;
      let sub=await reg.pushManager.getSubscription();
      if(sub){await api('/api/push/unsubscribe',{method:'POST',body:JSON.stringify({endpoint:sub.endpoint})});await sub.unsubscribe();updatePushButton(false);return;}
      const {publicKey}=await api('/api/push/public-key');const key=Uint8Array.from(atob(publicKey.replaceAll('-','+').replaceAll('_','/')+'='.repeat((4-publicKey.length%4)%4)),c=>c.charCodeAt(0));
      sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:key});await api('/api/push/subscribe',{method:'POST',body:JSON.stringify({subscription:sub.toJSON(),language:state.lang})});updatePushButton(true);
    }catch(error){alert(error.message||t('notificationsError'));}finally{button.disabled=false;}
  });

  $('logout').addEventListener('click', async () => {
    try { const reg=await navigator.serviceWorker?.getRegistration(new URL('.',location.href));const sub=await reg?.pushManager.getSubscription();if(sub){await api('/api/push/unsubscribe',{method:'POST',body:JSON.stringify({endpoint:sub.endpoint})});await sub.unsubscribe();} } catch {}
    try { await api('/api/auth/logout', {method:'POST', body:'{}'}); } catch {}
    if (state.heartbeatTimer) clearInterval(state.heartbeatTimer);
    state.heartbeatTimer = null;
    if (state.activityRefreshTimer) clearInterval(state.activityRefreshTimer);
    state.activityRefreshTimer = null;
    state.token = '';
    state.user = null;
    state.tickets = [];
    state.photoFiles = {ticket:[],comment:[]};
    state.openTicketId = null;
    sessionStorage.removeItem('repairs-session');
    $('appView').classList.add('hidden');
    $('loginView').classList.remove('hidden');
    $('logout').classList.add('hidden');
    $('pushToggle').classList.add('hidden');
  });
  $('newTicket').addEventListener('click', () => {
    $('ticketFormPanel').classList.remove('hidden');
    state.photoFiles.ticket = [];
    updatePhotoCount('ticket');
  });
  bindPhotoPicker($('ticketFormPanel'));
  document.querySelectorAll('[data-close]').forEach(button => button.addEventListener('click', () => $(button.dataset.close).classList.add('hidden')));
  $('statusFilter').addEventListener('change', () => loadTickets(1));
  $('ticketRefresh').addEventListener('click', async event => {
    const button = event.currentTarget;
    button.disabled = true;
    try { await loadTickets(); }
    finally { button.disabled = false; }
  });

  document.querySelectorAll('[data-ticket-view]').forEach(button => button.addEventListener('click', () => setTicketView(button.dataset.ticketView)));
  setTicketView(state.ticketView, false);
  $('exportExcel').addEventListener('click', async () => {
    const button = $('exportExcel');
    try {
      button.disabled = true;
      button.textContent = t('exportProgress');
      const headers = new Headers({Authorization:`Bearer ${state.token}`});
      const response = await fetch(API + '/api/admin/export-data', {headers});
      if (!response.ok) throw new Error(t('exportError'));
      const {tickets} = await response.json();
      if (!window.ExcelJS) throw new Error(t('exportError'));
      const workbook = new ExcelJS.Workbook();
      workbook.creator = 'Miftah Al Bahr';
      workbook.created = new Date();
      const reportSheet = workbook.addWorksheet(t('exportReportsSheet'), {views:[{state:'frozen', ySplit:1}]});
      const headersByKey = [
        ['reference','excelReference',38],['subject','subject',34],['category','category',20],
        ['description','description',55],['location','excelLocation',24],['status','statusLabel',18],
        ['resolutionReview','resolutionReview',32],
        ['creator','createdBy',24],['created','excelCreated',22],['updated','excelUpdated',22],
        ['resolved','excelResolved',22],['interventions','excelInterventions',58],['photoCount','excelPhotoCount',16]
      ];
      reportSheet.columns = headersByKey.map(([key,label,width]) => ({header:t(label),key,width}));
      for (const ticket of tickets) {
        const updates = (ticket.comments || []).map(comment => `${comment.created_at} — ${comment.author_name}: ${comment.body}`).join('\n');
        const photoCount = (ticket.photos || []).length + (ticket.comments || []).reduce((sum,comment) => sum + (comment.photos || []).length,0);
        reportSheet.addRow({
          reference:ticketReference(ticket) || ticket.id, subject:ticket.title, category:t(categoryKeys[ticket.category] || 'other'),
          description:ticket.description, location:ticketLocation(ticket),
          status:statusLabel(ticket), resolutionReview:t(resolutionReviewKey(ticket)), creator:ticket.created_by_name,
          created:excelDate(ticket.created_at), updated:excelDate(ticket.updated_at),
          resolved:excelDate(ticket.resolved_at), interventions:updates, photoCount
        });
      }
      styleExportSheet(reportSheet, headersByKey.length, [4,12], [9,10,11]);

      const photoSheet = workbook.addWorksheet(t('exportPhotosSheet'), {views:[{state:'frozen', ySplit:1}]});
      const photoHeaders = [t('excelReference'),t('excelTicket'),t('excelLocation'),t('excelContext'),t('excelAuthor'),t('excelDate'),t('excelPhoto')];
      photoSheet.columns = [{width:38},{width:34},{width:24},{width:22},{width:24},{width:22},{width:19}];
      photoSheet.addRow(photoHeaders);
      const photoRows = [];
      for (const ticket of tickets) {
        for (const photo of ticket.photos || []) photoRows.push({ticket,photo,context:t('photoTicket'),author:ticket.created_by_name});
        for (const comment of ticket.comments || []) for (const photo of comment.photos || []) photoRows.push({ticket,photo,context:t('photoIntervention'),author:comment.author_name});
      }
      for (const item of photoRows) {
        const row = photoSheet.addRow([ticketReference(item.ticket) || item.ticket.id,item.ticket.title,ticketLocation(item.ticket),item.context,item.author,excelDate(item.photo.created_at),t('excelPhoto')]);
        row.alignment = {vertical:'middle',wrapText:true};
      }
      styleExportSheet(photoSheet, photoHeaders.length, [2,3,4,5], [6], 66);
      for (let start=0; start<photoRows.length; start+=3) {
        await Promise.all(photoRows.slice(start,start+3).map(async (item,index) => {
          const row = photoSheet.getRow(start+index+2);
          try {
            const imageResponse = await fetch(API + `/api/photos/${encodeURIComponent(item.photo.id)}`, {headers});
            if (!imageResponse.ok) throw new Error('Photo indisponible');
            const imageBlob = await imageResponse.blob();
            const bitmap = await createImageBitmap(imageBlob);
            const scale = Math.min(1, 480 / Math.max(bitmap.width,bitmap.height));
            const canvas = document.createElement('canvas');
            canvas.width = Math.max(1,Math.round(bitmap.width*scale));
            canvas.height = Math.max(1,Math.round(bitmap.height*scale));
            const context = canvas.getContext('2d');
            context.drawImage(bitmap,0,0,canvas.width,canvas.height);
            bitmap.close();
            const base64 = canvas.toDataURL('image/jpeg',0.8);
            const imageId = workbook.addImage({base64,extension:'jpeg'});
            photoSheet.addImage(imageId,{tl:{col:6,row:row.number-1},ext:{width:112,height:64}});
          } catch {
            row.getCell(7).value = t('photoUnavailable');
          }
        }));
      }
      const output = await workbook.xlsx.writeBuffer();
      const blob = new Blob([output], {type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `signalements-${new Date().toISOString().slice(0,10)}.xlsx`;
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch { alert(t('exportError')); }
    finally { button.disabled = false; button.textContent = t('exportExcel'); }
  });
  $('accountsExport').addEventListener('click', async () => {
    const button = $('accountsExport');
    try {
      button.disabled = true;
      button.textContent = t('exportProgress');
      const accounts=[];
      for(let offset=0;;offset+=25){const page=await api(`/api/admin/accounts?offset=${offset}`);accounts.push(...(page.accounts||[]));if(!page.has_more)break;}
      if (!window.ExcelJS) throw new Error(t('exportError'));
      const workbook = new ExcelJS.Workbook();
      workbook.creator = 'Miftah Al Bahr';
      workbook.created = new Date();
      const sheet = workbook.addWorksheet(t('accountsSheet'), {views:[{state:'frozen', ySplit:1}]});
      const columns = [
        ['displayName','displayName',28],['type','accountType',18],['building','building',18],
        ['apartment','apartment',18],['phone','phoneNumber',24],['username','username',24],
        ['role','role',24],['status','connectionStatus',16],['created','excelCreated',22]
      ];
      sheet.columns = columns.map(([key,label,width]) => ({header:t(label),key,width}));
      for (const account of accounts || []) {
        const neighbor = account.type === 'neighbor';
        const service = account.is_community ? 'community' : account.is_quality ? 'quality' : 'accountNeighbor';
        const role = neighbor ? t(service) : t(roleKeys[account.role] || 'technician');
        const row = sheet.addRow({
          displayName:account.display_name || (neighbor ? t('neighborDefault') : account.username || t('accountStaff')),
          type:t(neighbor ? 'accountNeighbor' : 'accountStaff'),
          building:neighbor ? account.building || '' : '',
          apartment:neighbor ? account.apartment || '' : '',
          phone:neighbor ? account.phone_number || '' : '',
          username:neighbor ? '' : account.username || '',
          role,
          status:t(account.enabled ? 'enabledStatus' : 'disabled'),
          created:excelDate(account.created_at)
        });
        row.height = 30;
        const statusCell = row.getCell(8);
        statusCell.fill = {type:'pattern',pattern:'solid',fgColor:{argb:account.enabled?'FFDDF2E5':'FFFFE6CC'}};
        statusCell.font = {bold:true,color:{argb:account.enabled?'FF17633C':'FF805900'}};
      }
      styleExportSheet(sheet, columns.length, [1,3,4,5,6,7,8], [9], 36, 8);
      const output = await workbook.xlsx.writeBuffer();
      const blob = new Blob([output], {type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `comptes-miftah-al-bahr-${new Date().toISOString().slice(0,10)}.xlsx`;
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (error) {
      console.error('Account export failed:', error);
      alert(t('exportError'));
    } finally {
      button.disabled = false;
      button.textContent = t('exportAccounts');
    }
  });

  document.querySelectorAll('[data-account]').forEach(button => button.addEventListener('click', () => setAccountType(button.dataset.account)));

  function setAccountType(type) {
    state.accountType = type;
    document.querySelectorAll('[data-account]').forEach(button => button.classList.toggle('active', button.dataset.account === type));
    document.querySelectorAll('.account-neighbor').forEach(el => el.classList.toggle('hidden', type !== 'neighbor'));
    document.querySelectorAll('.account-staff').forEach(el => el.classList.toggle('hidden', type !== 'staff'));
    $('accountBuilding').required = type === 'neighbor';
    $('accountApartment').required = type === 'neighbor';
    $('serviceProfileWrap').classList.toggle('hidden', type !== 'neighbor');
    $('accountUsername').required = type === 'staff';
    $('accountDisplayName').required = true;
    $('accountRole').required = type === 'staff';
    $('accountSecret').minLength = type === 'staff' ? 12 : 6;
    updateAccountFormLanguage();
  }
  function updateAccountFormLanguage() {
    if (!$('accountSecretLabel')) return;
    $('accountSecretLabel').textContent = state.accountType === 'staff' ? t('temporaryPassword') : t('neighborCode');
    $('accountSecretHint').textContent = state.accountType === 'staff' ? t('staffPasswordHint') : t('sixChars');
  }

  let accountSearchTimer=null;
  $('accountSearch').addEventListener('input',()=>{clearTimeout(accountSearchTimer);accountSearchTimer=setTimeout(()=>loadAccounts(1),250)});
  $('accountSearchButton').addEventListener('click',()=>{clearTimeout(accountSearchTimer);loadAccounts(1)});
  $('accountSearch').addEventListener('keydown',event=>{if(event.key==='Enter'){event.preventDefault();clearTimeout(accountSearchTimer);loadAccounts(1)}});
  $('accountForm').addEventListener('submit', async event => {
    event.preventDefault();
    $('accountError').textContent = '';
    try {
      const body = state.accountType === 'neighbor'
        ? {type:'neighbor', building:$('accountBuilding').value, apartment:$('accountApartment').value, phone_number:$('accountPhone').value, display_name:$('accountDisplayName').value, code:$('accountSecret').value, service:$('accountService').value}
        : {type:'staff', username:$('accountUsername').value, display_name:$('accountDisplayName').value, role:$('accountRole').value, password:$('accountSecret').value};
      const path = state.editingAccount ? `/api/admin/accounts/${encodeURIComponent(state.editingAccount.id)}` : '/api/admin/accounts';
      await api(path, {method:state.editingAccount ? 'PATCH' : 'POST', body:JSON.stringify(body)});
      state.editingAccount = null;
      event.target.reset();
      setAccountType(state.accountType);
      $('accountSubmit').textContent = t('createReset');
      $('cancelAccountEdit').classList.add('hidden');
      await loadAccounts(1);
    } catch (error) { $('accountError').textContent = error.message; }
  });
  $('cancelAccountEdit').addEventListener('click', () => {
    state.editingAccount = null;
    $('accountForm').reset();
    $('accountError').textContent = '';
    $('accountSubmit').textContent = t('createReset');
    $('cancelAccountEdit').classList.add('hidden');
    setAccountType('neighbor');
  });
  $('ticketForm').addEventListener('submit', async event => {
    event.preventDefault();
    $('ticketError').textContent = '';
    const button = event.submitter;
    button.disabled = true;
    try {
      const photos = await compressFiles(state.photoFiles.ticket);
      const body = {title:$('title').value, category:$('category').value, description:$('description').value, photos};
      if (state.user.role === 'neighbor') body.location_type = $('ticketLocationType').value;
      if (['quality','community','technician','admin'].includes(state.user.role)) {
        body.building = $('reportedBuilding').value;
        body.apartment = $('reportedApartment').value;
      }
      await api('/api/tickets', {method:'POST', body:JSON.stringify(body)});
      event.target.reset();
      state.photoFiles.ticket = [];
      updatePhotoCount('ticket');
      $('ticketFormPanel').classList.add('hidden');
      await loadTickets(1);
    } catch (error) { $('ticketError').textContent = error.message; }
    finally { button.disabled = false; }
  });

  $('ticketLocationType').addEventListener('change', () => {
    $('ticketLocationWrap').classList.remove('location-invalid');
    $('ticketLocationWrap').querySelector('.location-error').classList.remove('visible');
  });
  $('ticketLocationType').addEventListener('invalid', event => {
    event.preventDefault();
    const wrap = $('ticketLocationWrap');
    wrap.classList.remove('location-invalid');
    void wrap.offsetWidth;
    wrap.classList.add('location-invalid');
    wrap.querySelector('.location-error').classList.add('visible');
    $('ticketLocationType').focus();
  });

  function bindPhotoPicker(root) {
    root.querySelectorAll('[data-photo-open]').forEach(button => button.addEventListener('click', () => $(button.dataset.photoOpen).click()));
    root.querySelectorAll('input[data-photo-key]').forEach(input => input.addEventListener('change', () => {
      const key = input.dataset.photoKey;
      const chosen = [...input.files];
      if (state.photoFiles[key].length + chosen.length > 4) {
        alert(t('maxFourPhotos'));
        input.value = '';
        return;
      }
      state.photoFiles[key].push(...chosen);
      input.value = '';
      updatePhotoCount(key);
    }));
  }

  function updatePhotoCount(key) {
    const count = $(key === 'ticket' ? 'ticketPhotoCount' : 'commentPhotoCount');
    if (count) count.textContent = state.photoFiles[key].length ? t('selectedPhotos',{count:state.photoFiles[key].length}) : '';
  }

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

  function excelDate(value) {
    if (!value) return null;
    const normalized = String(value).includes('T') ? String(value) : `${String(value).replace(' ','T')}Z`;
    const date = new Date(normalized);
    return Number.isNaN(date.getTime()) ? String(value) : date;
  }

  function styleExportSheet(sheet, columnCount, wrapColumns, dateColumns = [8,9,10], bodyRowHeight = 54, statusColumn = 6) {
    sheet.autoFilter = {from:{row:1,column:1},to:{row:1,column:columnCount}};
    const header = sheet.getRow(1);
    header.height = 30;
    header.eachCell({includeEmpty:true}, cell => {
      cell.fill = {type:'pattern',pattern:'solid',fgColor:{argb:'FF103F70'}};
      cell.font = {bold:true,color:{argb:'FFFFFFFF'},size:11};
      cell.alignment = {vertical:'middle',horizontal:'left',wrapText:true};
      cell.border = {bottom:{style:'medium',color:{argb:'FF087F88'}}};
    });
    sheet.eachRow({includeEmpty:false}, (row,rowNumber) => {
      if (rowNumber === 1) return;
      row.alignment = {vertical:'top',wrapText:true};
      row.height = bodyRowHeight;
      row.eachCell({includeEmpty:true}, cell => {
        cell.fill = {type:'pattern',pattern:'solid',fgColor:{argb:rowNumber%2?'FFF0F5F8':'FFFFFFFF'}};
        cell.border = {bottom:{style:'hair',color:{argb:'FFDCE6ED'}}};
      });
      for (const column of wrapColumns) row.getCell(column).alignment = {vertical:'top',wrapText:true};
      for (const column of dateColumns) row.getCell(column).numFmt = 'dd/mm/yyyy hh:mm';
      const status = row.getCell(statusColumn);
      const statusColors = {'À traiter':'FFFFF0C2','Open':'FFFFF0C2','مفتوح':'FFFFF0C2','En cours':'FFDDEEFF','In progress':'FFDDEEFF','قيد الإنجاز':'FFDDEEFF','Résolu':'FFDDF2E5','Resolved':'FFDDF2E5','تم الحل':'FFDDF2E5'};
      if (statusColors[String(status.value)]) status.fill = {type:'pattern',pattern:'solid',fgColor:{argb:statusColors[String(status.value)]}};
    });
  }

  function renderIdentity() {
    if (state.user.role === 'neighbor' || state.user.role === 'quality' || state.user.role === 'community') {
      const name = state.user.display_name || t('neighborDefault');
      $('identity').textContent = `${t('identityNeighbor', {name, apartment:state.user.apartment, building:state.user.building})}${state.user.role==='quality' ? ` · ${t('quality')}` : state.user.role==='community' ? ` · ${t('community')}` : ''}`;
    } else {
      $('identity').textContent = t('identityStaff', {name:state.user.display_name, role:t(roleKeys[state.user.role] || 'technician')});
    }
  }
  async function showApp() {
    $('loginView').classList.add('hidden');
    $('appView').classList.remove('hidden');
    $('neighborCodePanel').classList.toggle('hidden', !['neighbor','quality','community'].includes(state.user.role));
    $('logout').classList.remove('hidden');
    $('pushToggle').classList.remove('hidden');
    if (state.heartbeatTimer) clearInterval(state.heartbeatTimer);
    const sendHeartbeat = () => api('/api/auth/ping', {method:'POST', body:'{}'}).catch(() => {});
    sendHeartbeat();
    state.heartbeatTimer = setInterval(sendHeartbeat, 2 * 60 * 1000);
    renderIdentity();
    await refreshPushButton();
    const isAdmin = state.user.role === 'admin';
    $('adminNavigation').classList.toggle('hidden', !isAdmin);
    $('exportExcel').classList.toggle('hidden', !isAdmin);
    const isStaff = ['technician','admin'].includes(state.user.role);
    const canIntervene = ['technician','admin','quality','community'].includes(state.user.role);
    $('ticketLocationWrap').classList.toggle('hidden', state.user.role !== 'neighbor');
    $('ticketLocationType').required = state.user.role === 'neighbor';
    $('accountsPanel').classList.add('hidden');
    document.querySelectorAll('.staff-report-target').forEach(el => el.classList.toggle('hidden', !canIntervene));
    $('reportedBuilding').required = canIntervene;
    $('reportedApartment').required = canIntervene;
    $('reportedBuilding').readOnly = false;
    $('reportedBuilding').value = '';
    $('reportedApartment').value = '';
    showAdminView('incidents');
    await loadTickets();
    if (isAdmin && state.adminView === 'accounts') await loadAccounts();
    if (isAdmin && state.adminView === 'activity') await loadLoginActivity();
    await loadStatuses();
  }

  function showAdminView(view) {
    if (state.activityRefreshTimer) clearInterval(state.activityRefreshTimer);
    state.activityRefreshTimer = null;
    const admin = state.user?.role === 'admin';
    state.adminView = admin && ['dashboard','accounts','activity','statuses'].includes(view) ? view : 'incidents';
    const dashboard = state.adminView === 'dashboard';
    const accounts = state.adminView === 'accounts';
    const activity = state.adminView === 'activity';
    const statuses = state.adminView === 'statuses';
    $('adminNavigation').classList.toggle('hidden', !admin);
    $('dashboardPanel').classList.toggle('hidden', !dashboard);
    $('ticketFormPanel').classList.add('hidden');
    $('accountsPanel').classList.toggle('hidden', !admin || !accounts);
    $('activityPanel').classList.toggle('hidden', !admin || !activity);
    $('statusConfigPanel').classList.toggle('hidden', !admin || !statuses);
    $('ticketListHeader').classList.toggle('hidden', dashboard || accounts || activity || statuses);
    $('ticketList').classList.toggle('hidden', dashboard || accounts || activity || statuses);
    $('newTicket').classList.toggle('hidden', dashboard || accounts || activity || statuses);
    document.querySelectorAll('[data-admin-view]').forEach(button => button.classList.toggle('active', button.dataset.adminView === state.adminView));
    if (dashboard) loadAdminDashboard();
    if (accounts) loadAccounts();
    if (statuses) loadStatusConfigs();
    if (activity) {
      loadLoginActivity();
      state.activityRefreshTimer = setInterval(() => { if (!document.hidden) loadLoginActivity(); }, 60 * 1000);
    }
  }

  async function loadLoginActivity(page = state.activityPage) {
    if (state.user?.role !== 'admin') return;
    $('activityError').textContent = '';
    $('activityRows').innerHTML = `<tr><td colspan="7">…</td></tr>`;
    try {
      const targetPage=Math.max(1,Number(page)||1),offset=(targetPage-1)*25,data=await api(`/api/admin/activity?grouped=1&limit=25&offset=${offset}`),rows=data.activity||[];
      if(!rows.length&&targetPage>1&&(Number(data.total)||0)<=offset)return loadLoginActivity(targetPage-1);
      state.activityPage=data.page||targetPage;
      renderPagination('activityPagination',state.activityPage,Number(data.total)||0,nextPage=>loadLoginActivity(nextPage));
      const format=seconds=>seconds?new Date(seconds*1000).toLocaleString(locale[state.lang]):'—';
      const locationFor=item=>{const countryName=item.country?new Intl.DisplayNames([locale[state.lang]],{type:'region'}).of(item.country):'';return [item.city,countryName||item.country].filter(Boolean).join(', ')||t('unknownLocation')};
      $('activityRows').innerHTML=rows.length?rows.map(item=>{
        const account=`${item.user_name||'—'}${item.building||item.apartment?` · ${item.building||''}/${item.apartment||''}`:''}`;
        return `<tr><td>${escape(account)}</td><td>${escape(t(roleKeys[item.user_role]||'role'))}</td><td>${escape(locationFor(item))}</td><td>${escape(format(item.login_at))}</td><td>${escape(format(item.last_seen_at))}</td><td><span class="badge status-${item.active?'resolved':'open'}">${escape(t(item.active?'active':'inactive'))}</span></td><td><details class="activity-history" data-user-type="${escape(item.user_type)}" data-user-id="${escape(item.user_id)}"><summary>${escape(t('moreDetails'))} (${Number(item.session_count)||0})</summary><div class="activity-history-content"><p class="muted">…</p></div></details></td></tr>`;
      }).join(''):`<tr><td colspan="7" class="muted">${escape(t('activityEmpty'))}</td></tr>`;
    } catch(error){$('activityRows').innerHTML='';$('activityError').textContent=error.message;}
  }

  async function loadActivityHistory(details,page=1) {
    if(details.dataset.loading==='true')return;
    details.dataset.loading='true';
    const content=details.querySelector('.activity-history-content');
    content.innerHTML='<p class="muted">…</p>';
    try{
      const targetPage=Math.max(1,Number(page)||1),params=new URLSearchParams({user_type:details.dataset.userType,user_id:details.dataset.userId,offset:String((targetPage-1)*25)}),data=await api(`/api/admin/activity?${params}`),rows=data.activity||[];
      const format=seconds=>seconds?new Date(seconds*1000).toLocaleString(locale[state.lang]):'—';
      const locationFor=item=>{const countryName=item.country?new Intl.DisplayNames([locale[state.lang]],{type:'region'}).of(item.country):'';return [item.city,countryName||item.country].filter(Boolean).join(', ')||t('unknownLocation')};
      const history=rows.map(item=>`<li><strong>${escape(format(item.login_at))}</strong><span>${escape(locationFor(item))}</span><span>${escape(t(item.active?'active':'inactive'))}</span><small>${escape(t('lastActivity'))}: ${escape(format(item.last_seen_at))}</small></li>`).join(''),totalPages=Math.max(1,Math.ceil((Number(data.total)||0)/25));
      content.innerHTML=`<ol class="activity-history-list">${history}</ol>${totalPages>1?`<div class="activity-history-pagination"><button class="button secondary" type="button" data-activity-page="${targetPage-1}" ${targetPage<=1?'disabled':''}>${escape(t('previousPage'))}</button><span>${escape(t('pageOf',{page:targetPage,total:totalPages}))}</span><button class="button secondary" type="button" data-activity-page="${targetPage+1}" ${targetPage>=totalPages?'disabled':''}>${escape(t('nextPage'))}</button></div>`:''}`;
      details.dataset.loadedPage=String(targetPage);
    }catch(error){content.innerHTML=`<p class="error">${escape(error.message)}</p>`;}
    finally{details.dataset.loading='false';}
  }

  async function exportLoginActivity() {
    if (state.user?.role !== 'admin') return;
    const button = $('activityExport');
    button.disabled = true;
    const originalText = button.textContent;
    button.textContent = t('exportActivityProgress');
    $('activityError').textContent = '';
    try {
      const records = [];
      let offset = 0;
      const before = Math.floor(Date.now() / 1000);
      while (true) {
        const page = await api(`/api/admin/activity?limit=500&offset=${offset}&before=${before}`);
        const rows = page.activity || [];
        records.push(...rows);
        offset += rows.length;
        if (!page.has_more || !rows.length) break;
      }
      if (!records.length) {
        $('activityError').textContent = t('activityEmpty');
        return;
      }
      const headers = [t('account'), t('role'), t('building'), t('apartment'), t('city'), t('country'), t('lastConnection'), t('lastActivity'), t('connectionStatus')];
      const csvCell = value => `"${String(value ?? '').replaceAll('"', '""')}"`;
      const rows = records.map(item => [item.user_name, t(roleKeys[item.user_role] || 'role'), item.building, item.apartment, item.city, item.country, item.login_at ? new Date(item.login_at * 1000).toLocaleString(locale[state.lang]) : '', item.last_seen_at ? new Date(item.last_seen_at * 1000).toLocaleString(locale[state.lang]) : '', t(item.active ? 'active' : 'inactive')]);
      const csv = '\uFEFF' + [headers, ...rows].map(row => row.map(csvCell).join(';')).join('\r\n');
      const url = URL.createObjectURL(new Blob([csv], {type:'text/csv;charset=utf-8'}));
      const link = document.createElement('a');
      link.href = url;
      link.download = `connexions-${new Date().toISOString().slice(0,10)}.csv`;
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (error) {
      $('activityError').textContent = error.message;
    } finally {
      button.disabled = false;
      button.textContent = originalText;
    }
  }

  async function loadAdminDashboard() {
    if (state.user?.role !== 'admin') return;
    $('dashboardError').textContent = '';
    $('dashboardKpis').innerHTML = '<p class="muted">…</p>';
    try {
      state.dashboardData = await api('/api/admin/dashboard');
      renderDashboard();
    } catch (error) {
      state.dashboardData = null;
      $('dashboardError').textContent = error.message;
      $('dashboardKpis').innerHTML = '';
      $('dashboardRows').innerHTML = '';
    }
  }

  function dashboardDate(value) {
    if (!value) return '—';
    const date = new Date(String(value).includes('T') ? value : `${String(value).replace(' ','T')}Z`);
    return Number.isNaN(date.valueOf()) ? String(value) : date.toLocaleString(locale[state.lang]);
  }

  function renderDashboardBars(id, values, labelFor = value => value) {
    const root = $(id);
    if (!values.length) { root.innerHTML = `<p class="muted">${escape(dt('noDashboardTickets'))}</p>`; return; }
    const max = Math.max(1, ...values.map(item => item.count));
    root.innerHTML = values.map(item => `<div class="chart-bar-row"><span>${escape(labelFor(item.label))}</span><div class="chart-bar-track"><i style="width:${Math.max(3,Math.round(item.count/max*100))}%"></i></div><b>${item.count}</b></div>`).join('');
  }

  function incidentAgeClass(ticket, now = Date.now()) {
    if (!['open','in_progress'].includes(ticket.status)) return '';
    const value = String(ticket.created_at || '');
    const normalized = value.includes('T') ? value : value.includes(' ') ? `${value.replace(' ','T')}Z` : `${value}T00:00:00Z`;
    const created = new Date(normalized).getTime();
    if (!Number.isFinite(created) || created > now) return '';
    const age = now - created;
    if (age >= 14 * 24 * 60 * 60 * 1000) return 'ticket-age-critical';
    if (age >= 7 * 24 * 60 * 60 * 1000) return 'ticket-age-warning';
    return '';
  }

  function renderDashboard() {
    const data = state.dashboardData;
    if (!data || state.user?.role !== 'admin') return;
    const buildingSelect = $('dashboardBuilding'), selectedBuilding = buildingSelect.value;
    const buildings = [...new Set(data.tickets.map(ticket => String(ticket.building)))].sort((a,b) => a.localeCompare(b,undefined,{numeric:true}));
    buildingSelect.innerHTML = `<option value="">${escape(dt('allBuildings'))}</option>${buildings.map(building => `<option value="${escape(building)}">${escape(building==='0'?dt('commonAreas'):building)}</option>`).join('')}`;
    if (buildings.includes(selectedBuilding)) buildingSelect.value = selectedBuilding;
    const from = $('dashboardFrom').value, to = $('dashboardTo').value, building = buildingSelect.value, category = $('dashboardCategory').value, status = $('dashboardStatus').value;
    const tickets = data.tickets.filter(ticket => {
      const day = String(ticket.created_at || '').slice(0,10);
      return (!from || day >= from) && (!to || day <= to) && (!building || String(ticket.building) === building) && (!category || ticket.category === category) && (!status || ticket.status === status);
    });
    const statusCounts = {open:0,in_progress:0,resolved:0};
    const categoryCounts = new Map(), buildingCounts = new Map(), monthCounts = new Map();
    let daysTotal = 0, resolvedCount = 0;
    for (const ticket of tickets) {
      statusCounts[ticket.status] = (statusCounts[ticket.status] || 0) + 1;
      categoryCounts.set(ticket.category,(categoryCounts.get(ticket.category)||0)+1);
      const buildingName = String(ticket.building)==='0' && String(ticket.apartment)==='0' ? dt('commonAreas') : String(ticket.building);
      buildingCounts.set(buildingName,(buildingCounts.get(buildingName)||0)+1);
      const month = String(ticket.created_at || '').slice(0,7);
      if (month) monthCounts.set(month,(monthCounts.get(month)||0)+1);
      if (ticket.status === 'resolved' && ticket.resolved_at) {
        const duration = new Date(ticket.resolved_at.replace(' ','T')+'Z') - new Date(ticket.created_at.replace(' ','T')+'Z');
        if (Number.isFinite(duration) && duration >= 0) { daysTotal += duration / 86400000; resolvedCount++; }
      }
    }
    const pct = tickets.length ? Math.round(statusCounts.resolved / tickets.length * 100) : 0;
    const avg = resolvedCount ? `${(daysTotal/resolvedCount).toFixed(1)} ${dt('dayUnit')}` : '—';
    const kpis = [[dt('totalTickets'),tickets.length], [dt('openTickets'),statusCounts.open], [dt('progressTickets'),statusCounts.in_progress], [dt('resolvedTickets'),statusCounts.resolved], [dt('resolutionRate'),`${pct}%`], [dt('averageResolution'),avg]];
    $('dashboardKpis').innerHTML = kpis.map(([label,value]) => `<article class="dashboard-kpi"><span>${escape(label)}</span><strong>${escape(value)}</strong></article>`).join('');

    const pieColors = {open:'#e5a92e',in_progress:'#438dcc',resolved:'#36a36b'};
    let angle = 0;
    const slices = ['open','in_progress','resolved'].map(key => {
      const start = angle, end = angle + (tickets.length ? statusCounts[key] / tickets.length * 360 : 0);
      angle = end;
      return `${pieColors[key]} ${start}deg ${end}deg`;
    });
    $('dashboardPie').style.background = `conic-gradient(${slices.join(',')})`;
    $('dashboardPieTotal').textContent = tickets.length;
    $('dashboardPieLegend').innerHTML = ['open','in_progress','resolved'].map(key => `<span><i style="background:${pieColors[key]}"></i>${escape(t(statusKeys[key]))}<b>${statusCounts[key]}</b></span>`).join('');
    const months = [...monthCounts].sort(([a],[b])=>a.localeCompare(b)).slice(-10).map(([month,count]) => ({label:new Date(`${month}-01T00:00:00`).toLocaleDateString(locale[state.lang],{month:'short',year:'2-digit'}),count}));
    renderDashboardBars('dashboardMonths',months);
    renderDashboardBars('dashboardCategories',[...categoryCounts].map(([label,count])=>({label,count})).sort((a,b)=>b.count-a.count),value=>t(categoryKeys[value]||'other'));
    renderDashboardBars('dashboardBuildings',[...buildingCounts].map(([label,count])=>({label,count})).sort((a,b)=>b.count-a.count).slice(0,10));

    const commentMap = new Map(), activityMap = new Map();
    for (const comment of data.comments) { if (!commentMap.has(comment.ticket_id)) commentMap.set(comment.ticket_id,[]); commentMap.get(comment.ticket_id).push(comment); }
    for (const item of data.activity) { if (!activityMap.has(item.ticket_id)) activityMap.set(item.ticket_id,[]); activityMap.get(item.ticket_id).push(item); }
    state.dashboardPage=Math.min(state.dashboardPage,Math.max(1,Math.ceil(tickets.length/25)));
    const dashboardPageTickets=tickets.slice((state.dashboardPage-1)*25,state.dashboardPage*25);
    $('dashboardRows').innerHTML = tickets.length ? dashboardPageTickets.map(ticket => {
      const comments = commentMap.get(ticket.id)||[], activities = activityMap.get(ticket.id)||[];
      const people = new Map();
      for (const comment of comments) if (comment.author_name) people.set(comment.author_id||comment.author_name,`${comment.author_name} · ${t(roleKeys[comment.author_role]||'neighbor')}`);
      for (const item of activities) if (['status_changed','resolution_confirmed','resolution_rejected','admin_reopened_ticket'].includes(item.action)&&item.actor_name) people.set(item.actor_name,`${item.actor_name} · ${t(roleKeys[item.actor_role]||(item.actor_type==='staff'?'accountStaff':'neighbor'))}`);
      const participants = [...people.values()];
      const reviewText = ticket.resolution_review==='confirmed' ? dt('confirmed') : ticket.resolution_review==='rejected' ? dt('rejected') : dt('notReviewed');
      const review = ticket.resolution_reviewed_by ? `${ticket.resolution_reviewed_by} · ${reviewText} · ${dashboardDate(ticket.resolution_reviewed_at)}` : reviewText;
      const history = [
        ...comments.map(item=>({at:item.created_at,name:item.author_name,role:t(roleKeys[item.author_role]||'neighbor'),label:dt('commentAdded'),body:item.body})),
        ...activities.filter(item=>item.action!=='comment_added').map(item=>({at:item.created_at,name:item.actor_name,role:t(roleKeys[item.actor_role]||(item.actor_type==='staff'?'accountStaff':'neighbor')),label:dashboardActionLabel(item),body:dashboardActionDetails(item)}))
      ].sort((a,b)=>String(b.at).localeCompare(String(a.at)));
      const events = history.map(item=>`<li><small>${escape(dashboardDate(item.at))}</small><b>${escape(item.name||'—')} · ${escape(item.role)}</b><span>${escape(item.label)}</span>${item.body?`<p>${escape(item.body)}</p>`:''}</li>`).join('');
      return `<tr class="${incidentAgeClass(ticket)}"><td><strong><span class="ticket-reference">${escape(ticketReference(ticket))}</span> ${escape(ticket.title)}</strong><small>${escape(t(categoryKeys[ticket.category]||'other'))} · ${escape(ticketLocation(ticket))}</small><small>${escape(ticket.description)}</small><details><summary>${escape(dt('activityDetails'))} (${history.length})</summary><p><b>${escape(dt('openedBy'))}:</b> ${escape(ticket.created_by_name)} · ${escape(dashboardDate(ticket.created_at))}</p><ol class="dashboard-timeline">${events||`<li>${escape(dt('noInterveners'))}</li>`}</ol><button class="button secondary" type="button" data-dashboard-ticket="${escape(ticket.id)}">${escape(dt('openTicket'))}</button></details></td><td>${escape(ticket.created_by_name)}<small>${escape(dashboardDate(ticket.created_at))}</small></td><td>${participants.length?participants.map(escape).join('<br>'):escape(dt('noInterveners'))}</td><td>${escape(review)}</td><td>${statusBadge(ticket)}</td></tr>`;
    }).join('') : `<tr><td colspan="5" class="muted">${escape(dt('noDashboardTickets'))}</td></tr>`;
    $('dashboardRows').querySelectorAll('[data-dashboard-ticket]').forEach(button=>button.addEventListener('click',()=>openTicket(button.dataset.dashboardTicket)));
    renderPagination('dashboardPagination',state.dashboardPage,tickets.length,nextPage=>{state.dashboardPage=nextPage;renderDashboard()});
  }

  function dashboardActionLabel(item) {
    if (item.action==='ticket_created') return dt('created');
    if (item.action==='status_changed') return dt('statusChanged');
    if (item.action==='resolution_confirmed') return dt('resolutionConfirmed');
    if (item.action==='resolution_rejected') return dt('resolutionRejected');
    if (item.action==='admin_reopened_ticket') return dt('reopened');
    if (item.action==='ticket_updated') return dt('ticketEdited');
    return item.action;
  }
  function dashboardActionDetails(item) {
    if (!item.details) return '';
    try {
      const details=JSON.parse(item.details);
      if (item.action==='status_changed') return `${t(statusKeys[details.from]||'statusOpen')} → ${t(statusKeys[details.to]||'statusOpen')}`;
    } catch {}
    return '';
  }
  document.querySelectorAll('[data-admin-view]').forEach(button=>button.addEventListener('click',()=>showAdminView(button.dataset.adminView)));
  $('dashboardRefresh').addEventListener('click',loadAdminDashboard);

  $('activityRows').addEventListener('toggle',event=>{const details=event.target;if(details instanceof HTMLDetailsElement&&details.classList.contains('activity-history')&&details.open&&!details.dataset.loadedPage)loadActivityHistory(details,1);},true);
  $('activityRows').addEventListener('click',event=>{const button=event.target.closest('[data-activity-page]');if(button){const details=button.closest('.activity-history');if(details)loadActivityHistory(details,Number(button.dataset.activityPage));}});
  $('activityRefresh').addEventListener('click',loadLoginActivity);
  $('activityExport').addEventListener('click',exportLoginActivity);
  ['dashboardFrom','dashboardTo','dashboardBuilding','dashboardCategory','dashboardStatus'].forEach(id=>$(id).addEventListener('change',()=>{state.dashboardPage=1;renderDashboard()}));


  function renderStatusFilter() {
    const select = $('statusFilter'), selected = select.value;
    select.innerHTML = `<option value="">${escape(t('allStatuses'))}</option>` + state.statuses.filter(item=>item.enabled).map(item=>`<option value="${escape(item.id)}">${escape(item[`label_${state.lang}`]||item.label_fr)}</option>`).join('');
    if ([...select.options].some(option=>option.value===selected)) select.value = selected;
  }
  function statusLabel(ticket) {
    const status = state.statuses.find(item => item.id === ticket.status_config_id);
    if (status) return status[`label_${state.lang}`] || status.label_fr;
    return ticket[`status_label_${state.lang}`] || t(statusKeys[ticket.status] || 'statusOpen');
  }
  function statusOptions(ticket, isAdmin) {
    const options = state.statuses.filter(item => item.enabled && (item.allowed_roles.includes(state.user.role) || isAdmin) && (ticket.status!=='resolved' || isAdmin || item.workflow_state==='resolved'));
    const current = state.statuses.find(item => item.id === ticket.status_config_id);
    if (!options.length) return `<option value="${escape(ticket.status_config_id || ticket.status)}">${escape(statusLabel(ticket))}</option>`;
    if (current && !options.some(item => item.id === current.id)) options.unshift(current);
    if (ticket.status_config_id && !options.some(item => item.id === ticket.status_config_id)) options.unshift({id:ticket.status_config_id,label_fr:statusLabel(ticket),label_en:statusLabel(ticket),label_ar:statusLabel(ticket),enabled:false});
    return options.map(item => `<option value="${escape(item.id)}" ${ticket.status_config_id===item.id?'selected':''} ${item.enabled?'':'disabled'}>${escape(item[`label_${state.lang}`]||item.label_fr)}</option>`).join('');
  }
  function statusBadge(ticket) {
    const color = /^#[0-9a-f]{6}$/i.test(ticket.status_color || '') ? ticket.status_color : '';
    return `<span class="badge status-${escape(ticket.status)}"${color ? ` style="border:1px solid ${color};color:${color};background:${color}18"` : ''}>${escape(statusLabel(ticket))}</span>`;
  }
  async function loadStatuses() {
    if (!state.user) return;
    try { state.statuses = (await api('/api/status-config')).statuses || []; renderStatusFilter(); renderTickets(); }
    catch (error) { console.error('Could not load statuses', error); }
  }
  async function loadStatusConfigs() {
    if (state.user?.role !== 'admin') return;
    const list = $('statusConfigList'); list.innerHTML = '<p class="muted">…</p>';
    try {
      state.statuses = (await api('/api/status-config')).statuses || [];
      renderStatusFilter();
      list.innerHTML = state.statuses.map(item => `<article class="status-config-row"><span class="status-config-chip" style="--status-color:${escape(item.color)}">${escape(item.label_fr)} / ${escape(item.label_en)} / ${escape(item.label_ar)}</span><small>${escape(t(statusKeys[item.workflow_state]||'statusOpen'))} · ${escape(item.allowed_roles.join(', '))} · ${item.enabled ? escape(t('active')) : escape(t('disabled'))} · #${item.position}</small><div class="account-actions"><button type="button" data-status-edit="${escape(item.id)}">${escape(t('statusEdit'))}</button><button type="button" data-status-toggle="${escape(item.id)}">${escape(item.enabled ? t('disable') : t('enable'))}</button></div></article>`).join('') || `<p class="empty">${escape(t('emptyTickets'))}</p>`;
      list.querySelectorAll('[data-status-edit]').forEach(button => button.addEventListener('click', () => editStatusConfig(button.dataset.statusEdit)));
      list.querySelectorAll('[data-status-toggle]').forEach(button => button.addEventListener('click', async () => {
        const item = state.statuses.find(status => status.id === button.dataset.statusToggle); if (!item) return;
        try { await api(`/api/admin/status-config/${encodeURIComponent(item.id)}`, {method:'PATCH',body:JSON.stringify({...item,enabled:!item.enabled})}); await loadStatusConfigs(); await loadStatuses(); }
        catch (error) { alert(error.message); }
      }));
      renderTickets();
    } catch (error) { list.innerHTML = `<p class="error">${escape(error.message)}</p>`; }
  }
  function editStatusConfig(id) {
    const item = id ? state.statuses.find(status => status.id === id) : null;
    const form = $('statusConfigForm'); form.reset(); form.classList.remove('hidden'); $('statusConfigError').textContent = '';
    form.dataset.editId = item?.id || '';
    form.elements.namedItem('id').value = item?.id || '';
    form.elements.namedItem('id').readOnly = Boolean(item);
    form.elements.workflow_state.value = item?.workflow_state || 'open';
    form.elements.label_fr.value = item?.label_fr || '';
    form.elements.label_en.value = item?.label_en || '';
    form.elements.label_ar.value = item?.label_ar || '';
    form.elements.color.value = item?.color || '#087f88';
    form.elements.position.value = item?.position ?? (state.statuses.length + 1) * 10;
    form.elements.enabled.checked = item?.enabled ?? true;
    form.querySelectorAll('[name="allowed_roles"]').forEach(input => input.checked = item ? item.allowed_roles.includes(input.value) : true);
    form.scrollIntoView({behavior:'smooth',block:'center'});
  }
  $('newStatusConfig').addEventListener('click', () => editStatusConfig(null));
  $('cancelStatusConfig').addEventListener('click', () => $('statusConfigForm').classList.add('hidden'));
  $('statusConfigForm').addEventListener('submit', async event => {
    event.preventDefault(); const form = event.currentTarget, button = form.querySelector('[type="submit"]');
    const data = Object.fromEntries(new FormData(form)); data.allowed_roles = [...form.querySelectorAll('[name="allowed_roles"]:checked')].map(input => input.value); data.enabled = form.elements.enabled.checked; data.position = Number(data.position);
    button.disabled = true; $('statusConfigError').textContent = '';
    try { const id = form.dataset.editId; await api(id ? `/api/admin/status-config/${encodeURIComponent(id)}` : '/api/admin/status-config', {method:id?'PATCH':'POST',body:JSON.stringify(data)}); form.classList.add('hidden'); await loadStatusConfigs(); await loadStatuses(); }
    catch (error) { $('statusConfigError').textContent = error.message; }
    finally { button.disabled = false; }
  });

  function renderPagination(containerId,page,total,onPage) {
    const container=$(containerId),totalPages=Math.max(1,Math.ceil((Number(total)||0)/25));
    if(!container)return;
    container.classList.toggle('hidden',totalPages<=1);
    if(totalPages<=1){container.innerHTML='';return;}
    container.innerHTML=`<button class="button secondary" type="button" data-page-step="-1" ${page<=1?'disabled':''}>${escape(t('previousPage'))}</button><span>${escape(t('pageOf',{page,total:totalPages}))}</span><button class="button secondary" type="button" data-page-step="1" ${page>=totalPages?'disabled':''}>${escape(t('nextPage'))}</button>`;
    container.querySelectorAll('[data-page-step]').forEach(button=>button.addEventListener('click',()=>{if(!button.disabled)onPage(page+Number(button.dataset.pageStep))}));
  }
  async function loadTickets(page = state.ticketPage) {
    try {
      const targetPage=Math.max(1,Number(page)||1),offset=(targetPage-1)*25,params=new URLSearchParams({limit:'25',offset:String(offset)});
      if ($('statusFilter').value) params.set('status',$('statusFilter').value);
      const data = await api(`/api/tickets?${params}`);
      if (!(data.tickets||[]).length && targetPage>1 && (Number(data.total)||0)<=offset) return loadTickets(targetPage-1);
      state.ticketPage=data.page||targetPage;
      state.tickets = data.tickets || [];
      renderTickets();
      renderPagination('ticketPagination',state.ticketPage,Number(data.total)||0,nextPage=>loadTickets(nextPage));
      if (state.user?.role === 'admin' && state.adminView === 'dashboard') loadAdminDashboard();
    } catch (error) { $('ticketList').innerHTML = `<div class="notice">${escape(error.message)}</div>`; }
  }
  function setTicketView(view, persist = true) {
    state.ticketView = view === 'list' ? 'list' : 'cards';
    if (persist) localStorage.setItem(TICKET_VIEW_KEY, state.ticketView);
    document.querySelectorAll('[data-ticket-view]').forEach(button => {
      const active = button.dataset.ticketView === state.ticketView;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    renderTickets();
  }
  function renderTickets() {
    const filter = $('statusFilter').value;
    const list = state.tickets.filter(ticket => !filter || ticket.status_config_id === filter || (!ticket.status_config_id && ticket.status === filter));
    $('ticketList').classList.toggle('ticket-list-compact', state.ticketView === 'list');
    $('ticketList').innerHTML = list.length ? list.map(ticket => state.ticketView === 'list' ? `
      <article class="ticket-row ${incidentAgeClass(ticket)}" tabindex="0" role="button" data-ticket="${escape(ticket.id)}" aria-label="${escape(ticket.title)}">
        <div class="ticket-row-main"><h3><span class="ticket-reference">${escape(ticketReference(ticket))}</span> ${escape(ticket.title)}</h3><div class="meta"><span>${escape(t(categoryKeys[ticket.category] || 'other'))}</span><span>·</span><span>${escape(ticketLocation(ticket))}</span><span>·</span><span>${new Date(ticket.created_at).toLocaleDateString(locale[state.lang])}</span></div></div>
        <div class="ticket-row-summary"><span class="meta">${escape(t('commentsCount', {count:Number(ticket.comment_count)||0}))} · ${escape(t('reportedBy', {name:ticket.created_by_name}))}</span>${statusBadge(ticket)}</div>
      </article>` : `
      <article class="ticket-card ${incidentAgeClass(ticket)}" tabindex="0" role="button" data-ticket="${escape(ticket.id)}" aria-label="${escape(ticket.title)}">
        <div class="ticket-card-head"><div><h3><span class="ticket-reference">${escape(ticketReference(ticket))}</span> ${escape(ticket.title)}</h3>
          <div class="meta"><span>${escape(t(categoryKeys[ticket.category] || 'other'))}</span><span>·</span><span>${escape(ticketLocation(ticket))}</span><span>·</span><span>${new Date(ticket.created_at).toLocaleDateString(locale[state.lang])}</span></div>
        </div>${statusBadge(ticket)}</div>
        <p>${escape(ticket.description)}</p>
        <div class="meta"><span>${escape(t('commentsCount', {count:Number(ticket.comment_count)||0}))}</span><span>·</span><span>${escape(t('reportedBy', {name:ticket.created_by_name}))}</span></div>
      </article>`).join('') : `<div class="empty">${escape(t('emptyTickets'))}</div>`;
    document.querySelectorAll('[data-ticket]').forEach(el => {
      el.addEventListener('click', () => openTicket(el.dataset.ticket));
      el.addEventListener('keydown', event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); openTicket(el.dataset.ticket); } });
    });
  }

  function ticketReference(ticket) {
    return ticket.public_reference ? `#${ticket.public_reference}` : '';
  }

  function ticketLocation(ticket) {
    return String(ticket.building) === '0' && String(ticket.apartment) === '0'
      ? t('commonAreas')
      : `${ticket.building} / ${ticket.apartment}`;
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
  function showPhotoLightbox(image) {
    if (!image || image.classList.contains('photo-error') || !image.dataset.objectUrl) return;
    $('photoLightboxImage').src = image.dataset.objectUrl;
    $('photoLightboxImage').alt = image.alt || t('photoLightbox');
    if (!$('photoLightbox').open) $('photoLightbox').showModal();
  }
  $('ticketDetail').addEventListener('click', async event => {
    const image = event.target.closest('img[data-photo-url]');
    if (image) { showPhotoLightbox(image); return; }
    const edit = event.target.closest('[data-edit-comment]');
    if (edit) { const article=edit.closest('.comment'), commentId=edit.dataset.editComment, current=article.querySelector('p')?.textContent||'', body=prompt(t('editComment'),current);if(body===null)return;edit.disabled=true;try{await api(`/api/tickets/${encodeURIComponent(state.openTicketId)}/comments/${encodeURIComponent(commentId)}`,{method:'PATCH',body:JSON.stringify({body})});await loadTickets();await openTicket(state.openTicketId)}catch(error){alert(error.message);edit.disabled=false}return; }
    const remove = event.target.closest('[data-delete-comment]');
    if (remove) { const commentId=remove.dataset.deleteComment;if(!confirm(t('confirmDeleteComment')))return;remove.disabled=true;try{await api(`/api/tickets/${encodeURIComponent(state.openTicketId)}/comments/${encodeURIComponent(commentId)}`,{method:'DELETE'});await loadTickets();await openTicket(state.openTicketId)}catch(error){alert(error.message);remove.disabled=false} }
  });
  $('ticketDetail').addEventListener('keydown', event => {
    const image = event.target.closest('img[data-photo-url]');
    if (image && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      showPhotoLightbox(image);
    }
  });
  $('photoLightboxClose').addEventListener('click', () => $('photoLightbox').close());
  $('photoLightbox').addEventListener('click', event => {
    if (event.target === $('photoLightbox')) $('photoLightbox').close();
  });
  $('photoLightbox').addEventListener('close', () => $('photoLightboxImage').removeAttribute('src'));
  $('detailDialog').addEventListener('close', () => {
    if ($('photoLightbox').open) $('photoLightbox').close();
    revokePrivatePhotoUrls();
    state.photoFiles.comment = [];
    state.openTicketId = null;
  });

  async function openTicket(id,commentPage=1) {
    state.openTicketId = id;
    try {
      const detailParams=new URLSearchParams({comment_offset:String((Math.max(1,Number(commentPage)||1)-1)*25)}),{ticket,comments,photos,comment_total,comment_page}=await api(`/api/tickets/${encodeURIComponent(id)}?${detailParams}`);
      const lastCommentPage=Math.max(1,Math.ceil((Number(comment_total)||0)/25));
      if(Number(comment_page)>lastCommentPage)return openTicket(id,lastCommentPage);
      if ($('photoLightbox').open) $('photoLightbox').close();
      const isStaff = ['technician','admin','quality','community'].includes(state.user.role);
      const canComment = isStaff || (state.user.role==='neighbor' && ticket.created_by_type==='neighbor' && ticket.created_by_id===state.user.id);
      const canReviewResolution = ['quality','community'].includes(state.user.role);
      const canSetStatus = state.statuses.some(item=>item.enabled&&item.allowed_roles.includes(state.user.role));
      const isAdmin = state.user.role === 'admin';
      revokePrivatePhotoUrls();
      const photoMarkup = items => items.map(photo => `<img data-photo-url="${escape(photo.url)}" alt="${escape(t('photos'))}" aria-label="${escape(t('enlargePhoto'))}" role="button" tabindex="0" aria-haspopup="dialog" loading="lazy">`).join('');
      $('ticketDetail').innerHTML = `
        <p class="eyebrow">${escape(t(categoryKeys[ticket.category] || 'other'))} · ${escape(ticketLocation(ticket))}</p>
        <h2><span class="ticket-reference">${escape(ticketReference(ticket))}</span> ${escape(ticket.title)}</h2>
        ${isAdmin ? `<div class="admin-ticket-actions"><button id="editTicketToggle" class="button secondary" type="button">${escape(t('editTicket'))}</button><button id="deleteTicket" class="button danger-button" type="button">${escape(t('deleteTicket'))}</button></div><form id="editTicketForm" class="form-grid ticket-edit-form hidden"><label>${escape(t('subject'))}<input name="title" maxlength="120" required value="${escape(ticket.title)}"></label><label>${escape(t('category'))}<select name="category" required>${Object.entries(categoryKeys).filter(([category])=>category!=='Ascenseur'||ticket.category===category).map(([category,key])=>`<option value="${escape(category)}" ${ticket.category===category?'selected':''}>${escape(t(key))}</option>`).join('')}</select></label><label>${escape(t('building'))}<input name="building" maxlength="40" required value="${escape(ticket.building)}"></label><label>${escape(t('apartment'))}<input name="apartment" maxlength="40" required value="${escape(ticket.apartment)}"></label><label class="full">${escape(t('description'))}<textarea name="description" maxlength="3000" rows="5" required>${escape(ticket.description)}</textarea></label><div class="actions full"><button class="button primary" type="submit">${escape(t('saveTicket'))}</button><button id="cancelTicketEdit" class="button secondary" type="button">${escape(t('close'))}</button></div></form>` : ''}
        <p class="meta">${escape(t('statusLabel'))} : ${statusBadge(ticket)} · ${escape(t('createdBy'))} ${escape(ticket.created_by_name)} · ${new Date(ticket.created_at).toLocaleString(locale[state.lang])}</p>${['admin','technician'].includes(state.user.role)&&ticket.reporter_phone ? `<p class="meta reporter-phone"><strong>${escape(t('phoneNumber'))}:</strong> <a href="tel:${escape(ticket.reporter_phone.replace(/[^0-9+]/g,''))}">${escape(ticket.reporter_phone)}</a></p>` : ''}
        <p class="detail-description">${escape(ticket.description)}</p>
        <div class="photo-grid">${photoMarkup(photos)}</div>
        <h3>${escape(t('exchanges'))}</h3>
        <div id="ticketComments">${comments.map(comment => `<article class="comment"><strong>${escape(comment.author_name)} · ${escape(t(roleKeys[comment.author_role] || 'neighbor'))}</strong><small> — ${new Date(comment.created_at).toLocaleString(locale[state.lang])}</small><p>${escape(comment.body)}</p><div class="photo-grid">${photoMarkup(comment.photos || [])}</div>${isAdmin?`<div class="admin-ticket-actions comment-admin-actions"><button class="button secondary" type="button" data-edit-comment="${escape(comment.id)}">${escape(t('editComment'))}</button><button class="button danger-button" type="button" data-delete-comment="${escape(comment.id)}">${escape(t('deleteComment'))}</button></div>`:''}</article>`).join('') || `<p class="muted">${escape(t('noComments'))}</p>`}</div><div id="commentsPagination" class="pagination-controls hidden"></div>
        <p class="resolution-review"><strong>${escape(t('resolutionReview'))}:</strong> ${escape(t(resolutionReviewKey(ticket)))}</p>
        ${canComment ? `<form id="commentForm" class="actions"><textarea id="commentBody" maxlength="2000" placeholder="${escape(t('commentPlaceholder'))}"></textarea><div class="photo-picker comment-photo-picker"><button class="button secondary" type="button" data-photo-open="commentCamera">${escape(t('takePhoto'))}</button><button class="button secondary" type="button" data-photo-open="commentGallery">${escape(t('choosePhoto'))}</button><input id="commentCamera" class="photo-source" data-photo-key="comment" type="file" accept="image/*" capture="environment"><input id="commentGallery" class="photo-source" data-photo-key="comment" type="file" accept="image/*" multiple><small id="commentPhotoCount" class="photo-count"></small></div>${canSetStatus ? `<label class="status-action"><span>${escape(t('statusLabel'))}</span><select id="ticketStatus">${statusOptions(ticket,isAdmin)}</select></label>` : ''}<button class="button primary">${escape(t('saveUpdate'))}</button></form>` : ''}
        ${canReviewResolution && ticket.status==='resolved' ? `<section class="quality-review"><h3>${escape(t('resolutionReview'))}</h3><p>${escape(t(resolutionReviewKey(ticket)))}</p><form id="qualityReviewForm" class="actions"><textarea id="qualityReviewComment" maxlength="2000" placeholder="${escape(t('reviewCommentPlaceholder'))}"></textarea><button class="button primary" type="submit" name="decision" value="confirmed">${escape(t('confirmResolution'))}</button></form></section>` : ''}`;
      renderPagination('commentsPagination',Number(comment_page)||1,Number(comment_total)||0,nextPage=>openTicket(id,nextPage));
      if (!$('detailDialog').open) $('detailDialog').showModal();
      loadPrivatePhotos();
      if (isAdmin) {
        $('editTicketToggle').addEventListener('click', () => $('editTicketForm').classList.toggle('hidden'));
        $('cancelTicketEdit').addEventListener('click', () => $('editTicketForm').classList.add('hidden'));
        $('editTicketForm').addEventListener('submit', async event => {
          event.preventDefault();
          const form = event.currentTarget, submitButton = form.querySelector('[type="submit"]');
          submitButton.disabled = true;
          try {
            await api(`/api/tickets/${encodeURIComponent(id)}`, {method:'PATCH', body:JSON.stringify(Object.fromEntries(new FormData(form)))});
            await loadTickets();
            await openTicket(id);
          } catch (error) { alert(error.message); }
          finally { submitButton.disabled = false; }
        });
        $('deleteTicket').addEventListener('click', async event => {
          if (!confirm(t('confirmDeleteTicket', {title:ticket.title}))) return;
          event.currentTarget.disabled = true;
          try {
            await api(`/api/tickets/${encodeURIComponent(id)}`, {method:'DELETE'});
            revokePrivatePhotoUrls();
            $('detailDialog').close();
            state.openTicketId = null;
            await loadTickets();
          } catch (error) { alert(error.message); event.currentTarget.disabled = false; }
        });
      }
      if (canReviewResolution && ticket.status === 'resolved') {
        $('qualityReviewForm').addEventListener('submit', async event => {
          event.preventDefault();
          const button = event.submitter, decision = button.value, comment = $('qualityReviewComment').value.trim();
          if (decision === 'persistent' && !comment) { $('qualityReviewComment').focus(); return; }
          button.disabled = true;
          try {
            await api(`/api/tickets/${encodeURIComponent(id)}/resolution`, {method:'POST', body:JSON.stringify({decision, comment})});
            await loadTickets();
            await openTicket(id);
          } catch (error) { alert(error.message); }
          finally { button.disabled = false; }
        });
      }
      if (canComment) {
        bindPhotoPicker($('commentForm'));
        $('commentForm').addEventListener('submit', async event => {
          event.preventDefault();
          const submitButton = event.submitter;
          submitButton.disabled = true;
          try {
            const files = await compressFiles(state.photoFiles.comment);
            const update = {body:$('commentBody').value, photos:files};
            if ($('ticketStatus') && $('ticketStatus').value !== ticket.status_config_id) update.status_config_id = $('ticketStatus').value;
            await api(`/api/tickets/${encodeURIComponent(id)}/comments`, {method:'POST', body:JSON.stringify(update)});
            state.photoFiles.comment = [];
            await loadTickets();
            await openTicket(id);
          } catch (error) { alert(error.message); }
          finally { submitButton.disabled = false; }
        });
      }
    } catch (error) { alert(error.message); }
  }

  async function loadAccounts(page = state.accountPage) {
    try {
      const targetPage=Math.max(1,Number(page)||1),params=new URLSearchParams({offset:String((targetPage-1)*25)}),query=$('accountSearch').value.trim();if(query)params.set('q',query);const data=await api(`/api/admin/accounts?${params}`),accounts=data.accounts||[];
      state.accountPage=data.page||targetPage;
      renderPagination('accountPagination',state.accountPage,Number(data.total)||0,nextPage=>loadAccounts(nextPage));
      $('accountList').innerHTML = accounts.map(account => {
        const type = account.type === 'neighbor' ? t(account.is_community ? 'community' : account.is_quality ? 'quality' : 'accountNeighbor') : t('accountStaff');
        const name = account.display_name || (account.type === 'neighbor' ? t('nameMissing') : `${account.building} / ${account.apartment}`);
        const enabled = Boolean(account.enabled);
        const location = account.type === 'neighbor' ? ` · ${escape(account.building)} / ${escape(account.apartment)}` : '';
        const phone = account.type === 'neighbor' && account.phone_number ? ` · ${escape(account.phone_number)}` : '';
        return `<div class="account-row${enabled ? '' : ' disabled-account'}"><span><b>${escape(name)}</b><small>${location}${phone} · ${escape(type)}${enabled ? '' : ` · ${escape(t('disabled'))}`}</small></span><span class="account-actions"><button type="button" data-edit-account="${escape(account.id)}">${escape(t('editAccount'))}</button><button data-account-id="${escape(account.id)}" data-type="${escape(account.type)}" data-enabled="${enabled}">${escape(t(enabled ? 'disable' : 'enable'))}</button></span></div>`;
      }).join('') || `<p class="muted">${escape(t($('accountSearch').value.trim()?'accountSearchEmpty':'emptyAccounts'))}</p>`;
      document.querySelectorAll('[data-edit-account]').forEach(button => button.addEventListener('click', () => {
        const account = accounts.find(item => item.id === button.dataset.editAccount);
        if (!account) return;
        state.editingAccount = account;
        setAccountType(account.type === 'neighbor' ? 'neighbor' : 'staff');
        $('accountBuilding').value = account.building || '';
        $('accountApartment').value = account.apartment || '';
        $('accountPhone').value = account.phone_number || '';
        $('accountDisplayName').value = account.display_name || '';
        $('accountService').value = account.is_community ? 'community' : account.is_quality ? 'quality' : 'neighbor';
        $('accountUsername').value = account.username || '';
        $('accountRole').value = account.role || 'technician';
        $('accountSecret').value = '';
        $('accountSecret').required = false;
        $('accountSubmit').textContent = t('saveChanges');
        $('cancelAccountEdit').classList.remove('hidden');
        $('accountError').textContent = '';
        $('accountForm').scrollIntoView({behavior:'smooth',block:'center'});
      }));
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
