# Miftah Al Bahr CMS setup

The website is static and can be served by GitHub Pages. Decap CMS has been added at /admin/ with GitHub backend and content forms for sections and news.

## Important security prerequisite

Decap CMS GitHub backend requires an OAuth authentication server. GitHub Pages does not run OAuth server code. Set up a trusted OAuth provider and add its URL as backend.base_url in admin/config.yml. Do not put GitHub client secrets, personal access tokens, or passwords into this repository or frontend JavaScript. Restrict GitHub repository write access to the intended administrators.

Until OAuth is configured, the CMS editor cannot log in and publish. The public website and existing report remain usable.

## Publishing

In repository Settings > Pages, choose Deploy from a branch, main, / (root). The report remains at /MiftahAlBahr/ and the community homepage is at /MiftahAlBahr/home.html until you choose to switch the root homepage. After OAuth is configured, use /MiftahAlBahr/admin/ to manage sections and news.

New section cards can point to existing HTML pages or external links. Creating a card does not automatically generate a new HTML page. Images uploaded in the CMS will be stored in uploads/.
