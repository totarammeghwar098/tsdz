/* Shared helpers (replaces the DB queries + e() helper from index.php) */
(function () {
    var D = window.SITE_DATA || { profiles: [] };

    function e(v) {
        return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
        });
    }

    // file:// (double-click) uses relative paths + ?name=slug ; Cloudflare uses /slug
    var isFile = location.protocol === 'file:';
    var base = isFile ? '' : '/';

    function profileUrl(slug) {
        return isFile ? 'index.html?name=' + encodeURIComponent(slug) : '/' + encodeURIComponent(slug);
    }

    function folder(p) { return 'images/' + p.slug + '_' + p.id; }

    function imgUrl(p, file) {
        return base + 'images/' + encodeURIComponent(p.slug + '_' + p.id) + '/' + encodeURIComponent(file);
    }

    window.SiteData = {
        e: e,
        isFile: isFile,
        base: base,
        profileUrl: profileUrl,
        homeUrl: isFile ? 'index.html' : '/',
        folder: folder,
        imgUrl: imgUrl,
        // SELECT * FROM profiles ORDER BY id DESC
        all: function () {
            return D.profiles.slice().sort(function (a, b) { return b.id - a.id; });
        },
        // SELECT * FROM profiles WHERE slug = ? LIMIT 1
        bySlug: function (slug) {
            for (var i = 0; i < D.profiles.length; i++) {
                if (D.profiles[i].slug === slug) return D.profiles[i];
            }
            return null;
        },
        // WHERE id != ? ORDER BY id DESC LIMIT 36
        recommended: function (id) {
            return this.all().filter(function (p) { return p.id !== id; }).slice(0, 36);
        },
        profileImage: function (p) {
            return p.profile_image ? imgUrl(p, p.profile_image) : base + 'images/default-profile.jpg';
        },
        galleryImages: function (p) {
            return (p.gallery || []).map(function (f) { return imgUrl(p, f); });
        },
        // only http/https links are allowed for CTA buttons
        ctaLink: function (p) {
            try {
                var u = new URL(String(p.link || '').trim());
                if (u.protocol === 'http:' || u.protocol === 'https:') return u.href;
            } catch (err) {}
            return '#';
        }
    };
})();
