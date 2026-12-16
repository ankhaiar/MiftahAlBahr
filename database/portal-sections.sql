-- Sections shown on the Miftah Al Bahr public home page.
CREATE TABLE IF NOT EXISTS portal_sections (
  id TEXT PRIMARY KEY,
  url TEXT NOT NULL,
  image TEXT NOT NULL DEFAULT '',
  title_json TEXT NOT NULL,
  description_json TEXT NOT NULL,
  visible INTEGER NOT NULL DEFAULT 1 CHECK (visible IN (0,1)),
  position INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

INSERT OR IGNORE INTO portal_sections(id,url,image,title_json,description_json,visible,position) VALUES
('repairs','repairs.html','https://images.unsplash.com/photo-1621905251918-48416bd8575a?auto=format&fit=crop&w=1000&q=80','{"fr":"Signalements et travaux","ar":"التبليغ وتتبع الأشغال","en":"Issues and maintenance"}','{"fr":"Signaler un problème, suivre son avancement et consulter les réponses de l’équipe technique.","ar":"بلغوا على المشاكل وتبعوا تقدم الإصلاحات وردود الفريق التقني.","en":"Report a problem, follow its progress and read updates from the maintenance team."}',1,10),
('progress','suivi-travaux.html','https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=1000','{"fr":"Suivi des travaux","ar":"تتبع الأشغال","en":"Works progress"}','{"fr":"Consultez le tableau de bord des travaux de la résidence.","ar":"اطلعوا على لوحة تتبع أشغال الإقامة.","en":"View the residence works progress dashboard."}',1,20),
('gallery','gallery.html','https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?w=1000','{"fr":"Galerie","ar":"معرض الصور","en":"Gallery"}','{"fr":"Photos et activités de la résidence.","ar":"صور وأنشطة الإقامة.","en":"Community photos and activities."}',1,30),
('organization','organization.html','https://images.unsplash.com/photo-1521737711867-e3b97375f902?w=1000','{"fr":"Organisation","ar":"تنظيم الساكنة","en":"Community organization"}','{"fr":"Comités, rôles et initiatives.","ar":"اللجان والمسؤوليات والمبادرات.","en":"Committees, roles and initiatives."}',1,40),
('info','info.html','https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=1000','{"fr":"Informations diverses","ar":"معلومات متنوعة","en":"Other information"}','{"fr":"Annonces et informations utiles.","ar":"إعلانات ومعلومات مفيدة.","en":"Announcements and useful information."}',1,50),
('vote','vote.html','https://images.pexels.com/photos/7103187/pexels-photo-7103187.jpeg?auto=compress&cs=tinysrgb&w=1000','{"fr":"Vote et candidatures","ar":"التصويت والترشيحات","en":"Voting and applications"}','{"fr":"Consultez les candidats et participez aux commissions.","ar":"اطلعوا على المرشحين وشاركوا في اللجان.","en":"View candidates and join the committees."}',1,60);

INSERT OR IGNORE INTO portal_sections(id,url,image,title_json,description_json,visible,position) VALUES
('petition-cameras','https://www.petitionenligne.net/4-3-2-1','https://miftah-albahr-repairs.anissekhaiar.workers.dev/petition-signature-camera.webp','{"fr":"Pétition : accord pour l’installation des caméras","en":"Petition: agreement to install cameras","ar":"عريضة للموافقة على تركيب الكاميرات"}','{"fr":"Signez la pétition en ligne pour soutenir l’installation de caméras dans la résidence.","en":"Sign the online petition supporting the installation of cameras in the residence.","ar":"وقّعوا العريضة الإلكترونية لدعم تركيب الكاميرات في الإقامة."}',1,70);
