/* Home page: all profiles grid (was home.php) */
(function () {
    var HOME_CSS = `
	
	.profiles-section {
	    width: 100%;
	    max-width: 1200px;
	    margin: 0 auto;
	    padding: 35px 20px 60px;
	}
	
	/* HEADER */
	.profiles-header {
	    text-align: center;
	    margin-bottom: 35px;
	}
	
	.profiles-header h1 {
	    margin: 0 0 8px;
	    font-size: 34px;
	    font-weight: 800;
		color: navy	;
	    letter-spacing: -.8px;
	}
	
	.profiles-header p {
	    margin: 0;
	    color: #9999b2;
	    font-size: 15px;
	}
	
	/* GRID */
	.profiles-grid {
	    display: grid;
	    grid-template-columns: repeat(4, 1fr);
	    gap: 22px;
	}
	
	/* CARD */
	.profile-card {
	    position: relative;
	    display: block;
	    overflow: hidden;
	    background: linear-gradient(145deg, #171329, #111123);
	    border: 1px solid rgba(121,29,232,.28);
	    border-radius: 18px;
	    text-decoration: none;
	    color: inherit;
	    box-shadow: 0 5px 22px rgba(0,0,0,.25);
	    transition: transform .25s ease, box-shadow .25s ease,
	                border-color .25s ease;
	}
	
	.profile-card:hover {
	    transform: translateY(-6px);
	    border-color: rgba(240,0,155,.65);
	    box-shadow: 0 15px 35px rgba(0,0,0,.35),
	                0 0 20px rgba(240,0,155,.10);
	}
	
	/* IMAGE */
	.profile-card-image {
	    position: relative;
	    width: 100%;
	    aspect-ratio: 1 / 1;
	    overflow: hidden;
	    background: #121225;
	}
	
	.profile-card-image::after {
	    content: "";
	    position: absolute;
	    left: 0;
	    right: 0;
	    bottom: 0;
	    height: 35%;
	    background: linear-gradient(to top, rgba(9,9,20,.45), transparent);
	    pointer-events: none;
	}
	
	.profile-card-image img {
	    width: 100%;
	    height: 100%;
	    display: block;
	    object-fit: cover;
	    transition: transform .4s ease;
	}
	
	.profile-card:hover .profile-card-image img {
	    transform: scale(1.06);
	}
	
	/* ONLINE */
	.online-status {
	    position: absolute;
	    right: 13px;
	    bottom: 13px;
	    width: 12px;
	    height: 12px;
	    background: #22c55e;
	    border: 3px solid #171329;
	    border-radius: 50%;
	    z-index: 2;
	    box-shadow: 0 1px 7px rgba(0,0,0,.5);
	}
	
	/* VERIFIED */
	.verified-badge {
	    position: absolute;
	    top: 12px;
	    right: 12px;
	    width: 27px;
	    height: 27px;
	    display: flex;
	    align-items: center;
	    justify-content: center;
	    background: linear-gradient(135deg, #f0009b, #791de8);
	    color: #fff;
	    border-radius: 50%;
	    font-size: 14px;
	    font-weight: 800;
	    border: 2px solid #171329;
	    z-index: 3;
	    box-shadow: 0 3px 12px rgba(240,0,155,.3);
	}
	
	/* CONTENT */
	.profile-card-content {
	    padding: 17px 17px 16px;
	}
	
	.profile-name-row {
	    display: flex;
	    align-items: center;
	    gap: 7px;
	    margin-bottom: 5px;
	}
	
	.profile-name {
	    margin: 0;
	    font-size: 18px;
	    line-height: 1.2;
	    font-weight: 750;
	    color: #ffffff;
	    white-space: nowrap;
	    overflow: hidden;
	    text-overflow: ellipsis;
	}
	
	.mini-verified {
	    flex-shrink: 0;
	    width: 17px;
	    height: 17px;
	    display: flex;
	    align-items: center;
	    justify-content: center;
	    background: linear-gradient(135deg, #f0009b, #791de8);
	    color: #fff;
	    border-radius: 50%;
	    font-size: 9px;
	    font-weight: bold;
	}
	
	/* COUNTRY */
	.profile-country {
	    display: flex;
	    align-items: center;
	    gap: 6px;
	    margin-bottom: 15px;
	    font-size: 13px;
	    color: #aaa9c0;
	}
	
	.country-icon {
	    font-size: 13px;
	}
	
	/* STATS */
	.profile-stats {
	    display: flex;
	    align-items: center;
	    padding-top: 13px;
	    border-top: 1px solid rgba(121,29,232,.20);
	    gap: 22px;
	}
	
	.profile-stat {
	    display: flex;
	    align-items: center;
	    gap: 7px;
	    font-size: 13px;
	    color: #aaa9c0;
	}
	
	.profile-stat-icon {
	    width: 28px;
	    height: 28px;
	    display: flex;
	    align-items: center;
	    justify-content: center;
	    border-radius: 8px;
	    background: rgba(121,29,232,.15);
	    color: #e65ab8;
	    font-size: 13px;
	}
	
	.profile-stat strong {
	    display: block;
	    font-size: 14px;
	    color: #ffffff;
	}
	
	/* ARROW */
	.profile-arrow {
	    margin-left: auto;
	    width: 30px;
	    height: 30px;
	    display: flex;
	    align-items: center;
	    justify-content: center;
	    border-radius: 50%;
	    background: rgba(121,29,232,.16);
	    color: #e65ab8;
	    font-size: 15px;
	    transition: background .2s ease, color .2s ease,
	                transform .2s ease;
	}
	
	.profile-card:hover .profile-arrow {
	    background: linear-gradient(135deg, #f0009b, #791de8);
	    color: #fff;
	    transform: translateX(3px);
	}
	
	/* TABLET */
	@media (max-width: 1000px) {
	    .profiles-grid {
	        grid-template-columns: repeat(3, 1fr);
	        gap: 18px;
	    }
	}
	
	/* MOBILE */
	@media (max-width: 700px) {
	    .profiles-section {
	        padding: 25px 14px 45px;
	    }
	
	    .profiles-header h1 {
	        font-size: 28px;
	    }
	
	    .profiles-grid {
	        grid-template-columns: repeat(2, 1fr);
	        gap: 13px;
	    }
	
	    .profile-card {
	        border-radius: 14px;
	    }
	
	    .profile-card-content {
	        padding: 13px;
	    }
	
	    .profile-name {
	        font-size: 15px;
	    }
	
	    .profile-country {
	        font-size: 12px;
	        margin-bottom: 11px;
	    }
	
	    .profile-stats {
	        gap: 9px;
	        padding-top: 10px;
	    }
	
	    .profile-stat {
	        gap: 4px;
	        font-size: 11px;
	    }
	
	    .profile-stat-icon {
	        width: 24px;
	        height: 24px;
	        font-size: 11px;
	    }
	
	    .profile-stat strong {
	        font-size: 12px;
	    }
	
	    .profile-arrow {
	        display: none;
	    }
	
	    .verified-badge {
	        width: 23px;
	        height: 23px;
	        top: 9px;
	        right: 9px;
	        font-size: 12px;
	    }
	}
	
	/* SMALL MOBILE */
	@media (max-width: 380px) {
	    .profiles-grid {
	        gap: 10px;
	    }
	
	    .profile-card-content {
	        padding: 11px;
	    }
	
	    .profile-name {
	        font-size: 14px;
	    }
	}

`;

    var ICON = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Ccircle cx='32' cy='32' r='30' fill='%23f0009b'/%3E%3C/svg%3E";

    window.renderHome = function (root) {
        document.title = 'NTAD';

        var link = document.createElement('link');
        link.rel = 'icon';
        link.type = 'image/svg+xml';
        link.href = ICON;
        document.head.appendChild(link);

        var st = document.createElement('style');
        st.textContent = HOME_CSS;
        document.head.appendChild(st);

        var profiles = SiteData.all();

        var cards = profiles.map(function (p) {
            return `
            <a href="${SiteData.profileUrl(p.slug)}" class="profile-card">
                <div class="profile-card-image">
                    <img src="${SiteData.e(SiteData.profileImage(p))}" alt="${SiteData.e(p.name)}" loading="lazy">
                    <div class="online-status"></div>
                    <div class="verified-badge">✓</div>
                </div>
                <div class="profile-card-content">
                    <div class="profile-name-row">
                        <h2 class="profile-name">${SiteData.e(p.name)}</h2>
                        <span class="mini-verified">✓</span>
                    </div>
                    <div class="profile-country">
                        <span class="country-icon">🌍</span>
                        <span>${SiteData.e(p.country)}</span>
                    </div>
                    <div class="profile-stats">
                        <div class="profile-stat">
                            <div class="profile-stat-icon">▶</div>
                            <div><strong>${p.videos_count | 0}</strong></div>
                        </div>
                        <div class="profile-stat">
                            <div class="profile-stat-icon">▣</div>
                            <div><strong>${p.photos_count | 0}</strong></div>
                        </div>
                        <div class="profile-arrow">→</div>
                    </div>
                </div>
            </a>`;
        }).join('');

        root.innerHTML = `
        <section class="profiles-section">
            <div class="profiles-header">
                <h1>Discover Profiles</h1>
                <p>Browse all available profiles</p>
            </div>
            <div class="profiles-grid">${cards}</div>
            <div id="footerMount"></div>
        </section>`;

        window.renderFooter(document.getElementById('footerMount'));
    };
})();
