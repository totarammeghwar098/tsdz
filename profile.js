/* Profile page (was the second half of index.php) */
(function () {
    var E = function (v) { return SiteData.e(v); };

    function addLink(href, attrs) {
        var l = document.createElement('link');
        l.rel = 'stylesheet';
        l.href = href;
        document.head.appendChild(l);
        return l;
    }

    function loadScript(src, cb) {
        var s = document.createElement('script');
        s.src = src;
        s.onload = cb;
        document.body.appendChild(s);
    }

    function setMeta(name, content) {
        var m = document.createElement('meta');
        m.name = name;
        m.content = content;
        document.head.appendChild(m);
    }

    window.renderNotFound = function (root) {
        document.title = '404 - Not Found';
        root.innerHTML = '<div style="min-height:100vh;display:flex;align-items:center;justify-content:center;text-align:center;font-family:Arial,sans-serif;background:#090914;color:#fff"><div><h1>404</h1><p>Profile not found.</p><p><a href="' + SiteData.homeUrl + '" style="color:#ff43b5">Go to home</a></p></div></div>';
    };

    window.renderProfile = function (root, p) {
        var name = p.name ? p.name.toUpperCase() : ''; // Model name uppercase
        var cta = SiteData.ctaLink(p);
        var profileImage = SiteData.profileImage(p);
        var gallery = SiteData.galleryImages(p);
        var recommended = SiteData.recommended(p.id);

        // ---- head ----
        document.title = name;
        setMeta('description', name + ' - Exclusive content and photos.');
        setMeta('theme-color', '#090914');

        var icon = document.createElement('link');
        icon.rel = 'icon';
        icon.type = 'image/svg+xml';
        icon.href = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Ccircle cx='50' cy='50' r='45' fill='%23f0009b'/%3E%3C/svg%3E";
        document.head.appendChild(icon);

        addLink('https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css');
        addLink('https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css');
        addLink(SiteData.base + 'style.css');

        // ---- gallery ----
        var galleryHtml;
        if (gallery.length > 0) {
            galleryHtml = '<div class="row row-cols-2 row-cols-lg-3 g-3 gallery-grid">' +
                gallery.map(function (img, i) {
                    return `
                <div class="col">
                    <button type="button" class="gallery-item" data-bs-toggle="modal" data-bs-target="#galleryPopup"
                        data-image="${E(img)}" data-name="${E(name)}">
                        <img src="${E(img)}" alt="${E(name)} Photo ${i + 1}" loading="lazy">
                        <div class="gallery-overlay">
                            <span><i class="bi bi-eye-fill"></i> VIEW CONTENT</span>
                            <i class="bi bi-box-arrow-up-right"></i>
                        </div>
                    </button>
                </div>`;
                }).join('') + '</div>';
        } else {
            galleryHtml = `
            <div class="empty-gallery">
                <i class="bi bi-images"></i>
                <h3>No Photos Available</h3>
                <p>Gallery images will appear here.</p>
            </div>`;
        }

        // ---- recommended ----
        var recHtml = recommended.map(function (r) {
            var recName = r.name ? r.name.toUpperCase() : ''; // Recommended name uppercase
            var search = (r.name + ' ' + r.slug).toLowerCase();
            return `
            <div class="col recommended-col" data-status="live" data-search="${E(search)}">
                <a href="${SiteData.profileUrl(r.slug)}" target="_blank" rel="noopener noreferrer" class="recommended-card">
                    <div class="recommended-image">
                        <img src="${E(SiteData.profileImage(r))}" alt="${E(recName)}" loading="lazy">
                        <span class="model-status live-badge">LIVE</span>
                        <div class="recommended-hover"><i class="bi bi-box-arrow-up-right"></i></div>
                    </div>
                    <div class="recommended-info">
                        <div class="recommended-name">${E(recName)}</div>
                        <div class="recommended-meta">
                            <span class="recommended-username">@${E(r.slug)}</span>
                            <span class="mini-live-dot"></span>
                            <span class="live-now-text">LIVE NOW</span>
                        </div>
                        <div class="recommended-stats">
                            <span><i class="bi bi-play-btn"></i> ${r.videos_count | 0}</span>
                            <span><i class="bi bi-images"></i> ${r.photos_count | 0}</span>
                        </div>
                    </div>
                </a>
            </div>`;
        }).join('');

        var countryHtml = p.country ? `<span class="country">${E(p.country)}</span>` : '';

        root.innerHTML = `
<div class="page-wrapper">
    <main class="container main-container">

        <section class="profile-card">
            <div class="row align-items-center g-4">
                <div class="col-12 col-lg-7">
                    <div class="profile-info">
                        <a href="${E(cta)}" target="_blank" rel="noopener noreferrer" class="profile-avatar-link">
                            <div class="avatar-wrapper">
                                <div class="avatar-glow"></div>
                                <div class="avatar"><img src="${E(profileImage)}" alt="${E(name)}"></div>
                                <span class="online-indicator"></span>
                            </div>
                        </a>
                        <div class="profile-details">
                            <div class="name-row">
                                <h1>${E(name)}</h1>
                                ${countryHtml}
                                <span class="verified-icon" title="Verified"><i class="bi bi-check-lg"></i></span>
                            </div>
                            <div class="username">@${E(p.slug)}</div>
                            <div class="live-status"><span class="live-dot"></span><span>LIVE NOW</span></div>
                            <div class="profile-stats">
                                <div class="stat-item"><i class="bi bi-play-btn-fill"></i><strong>${p.videos_count | 0}</strong><span>Videos</span></div>
                                <span class="stat-divider"></span>
                                <div class="stat-item"><i class="bi bi-images"></i><strong>${p.photos_count | 0}</strong><span>Photos</span></div>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="col-12 col-lg-5">
                    <div class="profile-actions">
                        <a href="${E(cta)}" target="_blank" rel="noopener noreferrer" class="action-button livestream-button">
                            <span><i class="bi bi-broadcast"></i> 18+ LIVESTREAM</span>
                            <i class="bi bi-box-arrow-up-right action-arrow"></i>
                        </a>
                        <a href="${E(cta)}" target="_blank" rel="noopener noreferrer" class="action-button premium-button">
                            <span><i class="bi bi-gem"></i> VIEW PREMIUM CONTENT</span>
                            <i class="bi bi-chevron-down action-arrow"></i>
                        </a>
                    </div>
                </div>
            </div>
        </section>

        <section class="gallery-section">
            <div class="gallery-header">
                <div class="gallery-heading">
                    <span class="heading-dot"></span>
                    <h2>PHOTO GALLERY</h2>
                    <span class="gallery-count" id="galleryCount">${gallery.length} PHOTOS</span>
                </div>
                <div class="gallery-subtitle">Updated gallery</div>
            </div>
            ${galleryHtml}
        </section>

        <div class="modal fade gallery-popup" id="galleryPopup" tabindex="-1" aria-hidden="true">
            <div class="modal-dialog modal-dialog-centered modal-lg">
                <div class="modal-content gallery-popup-content">
                    <div class="modal-header gallery-popup-header">
                        <h5 class="modal-title" id="galleryPopupTitle">${E(name)}</h5>
                        <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Close"></button>
                    </div>
                    <div class="modal-body gallery-popup-body">
                        <h3>Watch more FREE content</h3>
                        <ol class="gallery-popup-steps">
                            <li>Create a FREE Account</li>
                            <li>Get the Free Lifetime Membership</li>
                            <li>Explore Thousands of Models and Creators</li>
                        </ol>
                        <img id="galleryPopupImage" class="gallery-popup-image" src="" alt="">
                        <a id="galleryPopupJoin" class="gallery-popup-join" href="${E(cta)}" target="_blank" rel="noopener noreferrer">JOIN FOR FREE</a>
                    </div>
                </div>
            </div>
        </div>

        <section class="recommended-section">
            <div class="recommended-header">
                <div class="recommended-title"><span class="heading-dot"></span><h2>RECOMMENDED FOR YOU</h2></div>
                <span class="recommended-total">${recommended.length} PROFILES</span>
            </div>
            <div class="recommended-controls">
                <div class="recommended-search">
                    <i class="bi bi-search"></i>
                    <input type="search" id="profileSearch" placeholder="Search by model username or theme..." autocomplete="off">
                </div>
            </div>
            <div class="recommended-subtitle" id="profileCount">Showing ${recommended.length} available profiles.</div>
            <div class="row row-cols-2 row-cols-sm-3 row-cols-lg-4 row-cols-xl-6 g-3 recommended-grid" id="recommendedGrid">${recHtml}</div>
            <div class="no-recommended" id="noRecommended" hidden>
                <i class="bi bi-search"></i>
                <h3>No Profiles Found</h3>
                <p>Try another username or filter.</p>
            </div>
        </section>

        <section class="bottom-cta">
            <div class="bottom-cta-content"><span class="bottom-live-dot"></span><span>Want to see more exclusive content?</span></div>
            <a href="${E(cta)}" target="_blank" rel="noopener noreferrer" class="bottom-cta-button">EXPLORE NOW <i class="bi bi-arrow-up-right"></i></a>
        </section>

        <div id="footerMount"></div>
    </main>
</div>`;

        window.renderFooter(document.getElementById('footerMount'));

        loadScript('https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js', function () {
            loadScript(SiteData.base + 'script.js', function () { window.initPage(); });
        });
    };
})();