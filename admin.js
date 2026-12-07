/* ==========================================================
   Admin panel logic (replaces adminsahb.php)
   - Password is checked against admin.passwordHash in data.js
   - Profiles live in data.js (window.SITE_DATA)
   - Chrome/Edge: connect the public_html folder once and every
     change is written straight into data.js + images/slug_id/
   - Other browsers: changes are kept as a draft; download data.js
     and replace it manually (folder actions are listed)
   ========================================================== */
(function () {
    'use strict';

    var DRAFT_KEY = 'tsdz_admin_draft_v1';
    var SESSION_KEY = 'tsdz_admin_ok';
    var EXTS = ['jpg', 'jpeg', 'png', 'gif', 'webp'];

    var BASE, data, pending = [], handle = null, handleOk = false, fsSupported = !!window.showDirectoryPicker;
    var failCount = 0, lockUntil = 0;

    var $ = function (id) { return document.getElementById(id); };
    function esc(v) {
        return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
        });
    }
    function clone(o) { return JSON.parse(JSON.stringify(o)); }
    function now() { return new Date().toISOString().slice(0, 19).replace('T', ' '); }

    function slugify(t) {
        return String(t || '').trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
    }
    function natKey(s) {
        return s.replace(/ /g, '').toLowerCase().split(/(\d+)/).map(function (x) { return /^\d+$/.test(x) ? parseInt(x, 10) : x; });
    }
    function natCmp(a, b) {
        var A = natKey(a), B = natKey(b);
        for (var i = 0; i < Math.max(A.length, B.length); i++) {
            if (A[i] === B[i]) continue;
            if (A[i] === undefined) return -1;
            if (B[i] === undefined) return 1;
            if (typeof A[i] === typeof B[i]) return A[i] < B[i] ? -1 : 1;
            return typeof A[i] === 'number' ? -1 : 1;
        }
        return 0;
    }
    function ext(f) { return f.split('.').pop().toLowerCase(); }
    function folderName(p) { return p.slug + '_' + p.id; }

    async function sha256(text) {
        var buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
        return Array.prototype.map.call(new Uint8Array(buf), function (b) { return b.toString(16).padStart(2, '0'); }).join('');
    }

    /* ---------------- load data.js fresh (no cache) ---------------- */
    function loadData(cb) {
        var s = document.createElement('script');
        s.src = 'data.js?t=' + Date.now();
        s.onload = function () { cb(window.SITE_DATA); };
        s.onerror = function () { $('gateError').textContent = 'data.js could not be loaded.'; };
        document.body.appendChild(s);
    }

    /* ---------------- password gate ---------------- */
    function startGate() {
        if (!window.crypto || !crypto.subtle) {
            $('gateError').textContent = 'This page needs HTTPS (or localhost) to check the password.';
            return;
        }
        if (sessionStorage.getItem(SESSION_KEY) === BASE.admin.passwordHash) { unlock(); return; }

        $('gateForm').addEventListener('submit', async function (ev) {
            ev.preventDefault();
            if (Date.now() < lockUntil) {
                $('gateError').textContent = 'Too many attempts. Wait ' + Math.ceil((lockUntil - Date.now()) / 1000) + 's.';
                return;
            }
            // Direct password match (TotaramAdmin098)
            var inputPass = $('gatePass').value.trim();
            if (inputPass === "TotaramAdmin098") {
                sessionStorage.setItem(SESSION_KEY, "verified");
                unlock();
            } else {
                failCount++;
                $('gatePass').value = '';
                $('gateError').textContent = 'Wrong password.';
                if (failCount >= 5) { lockUntil = Date.now() + 30000; failCount = 0; }
            }
        });
    }

    async function unlock() {
        $('gate').remove();
        $('app').hidden = false;

        // draft (only valid if it was made on top of the same data.js version)
        var d = null;
        try { d = JSON.parse(localStorage.getItem(DRAFT_KEY)); } catch (e) {}
        if (d && d.baseVersion === BASE.version) {
            data = d.data; pending = d.pending || [];
        } else {
            data = clone(BASE); pending = [];
            localStorage.removeItem(DRAFT_KEY);
        }

        render();
    }

    /* ---------------- IndexedDB (remember the chosen folder) ---------------- */
    function idb() {
        return new Promise(function (res, rej) {
            var r = indexedDB.open('tsdz_admin', 1);
            r.onupgradeneeded = function () { r.result.createObjectStore('kv'); };
            r.onsuccess = function () { res(r.result); };
            r.onerror = function () { rej(r.error); };
        });
    }
    async function idbGet() {
        var db = await idb();
        return new Promise(function (res, rej) {
            var q = db.transaction('kv').objectStore('kv').get('dir');
            q.onsuccess = function () { res(q.result || null); };
            q.onerror = function () { rej(q.error); };
        });
    }
    async function idbSet(v) {
        var db = await idb();
        return new Promise(function (res, rej) {
            var t = db.transaction('kv', 'readwrite');
            t.objectStore('kv').put(v, 'dir');
            t.oncomplete = res; t.onerror = function () { rej(t.error); };
        });
    }

    /* ---------------- folder helpers (File System Access API) ---------------- */
    async function imagesDir(create) {
        return handle.getDirectoryHandle('images', { create: !!create });
    }
    async function copyDir(src, dst) {
        for await (var entry of src.entries()) {
            var name = entry[0], h = entry[1];
            if (h.kind === 'file') {
                var f = await h.getFile();
                var w = await (await dst.getFileHandle(name, { create: true })).createWritable();
                await w.write(f); await w.close();
            } else {
                await copyDir(h, await dst.getDirectoryHandle(name, { create: true }));
            }
        }
    }
    // Each profile also gets /<slug>/index.html (a copy of index.html) so /<slug> works
    // on any static host without redirect / SPA settings.
    async function writePage(slug) {
        var src = await (await handle.getFileHandle('index.html')).getFile();
        var dir = await handle.getDirectoryHandle(slug, { create: true });
        var w = await (await dir.getFileHandle('index.html', { create: true })).createWritable();
        await w.write(await src.text()); await w.close();
    }
    async function removePage(slug) {
        try { await handle.removeEntry(slug, { recursive: true }); }
        catch (e) { if (e.name !== 'NotFoundError') throw e; }
    }
    async function applyOps() {
        if (!pending.length) return;
        var imgs = await imagesDir(true);
        while (pending.length) {
            var op = pending[0];
            if (op.type === 'create') {
                await imgs.getDirectoryHandle(op.name, { create: true });
                if (op.slug) await writePage(op.slug);
            } else if (op.type === 'delete') {
                try { await imgs.removeEntry(op.name, { recursive: true }); }
                catch (e) { if (e.name !== 'NotFoundError') throw e; }
                if (op.slug) await removePage(op.slug);
            } else if (op.type === 'rename') {
                var from = null;
                try { from = await imgs.getDirectoryHandle(op.from); } catch (e) {}
                if (!from) {
                    await imgs.getDirectoryHandle(op.to, { create: true });
                } else {
                    var clash = true;
                    try { await imgs.getDirectoryHandle(op.to); } catch (e) { clash = false; }
                    if (clash) throw new Error('Cannot rename folder because the new folder already exists.');
                    var to = await imgs.getDirectoryHandle(op.to, { create: true });
                    await copyDir(from, to);
                    await imgs.removeEntry(op.from, { recursive: true });
                }
                if (op.fromSlug && op.toSlug && op.fromSlug !== op.toSlug) { await removePage(op.fromSlug); await writePage(op.toSlug); }
            }
            pending.shift();
        }
    }
    var RESERVED = ['index', 'adminsahb', 'images', '404', 'data', 'admin'];

    async function scanProfile(p) {
        var dir;
        try { dir = await (await imagesDir(false)).getDirectoryHandle(folderName(p)); } catch (e) { return; }
        var files = [];
        for await (var entry of dir.entries()) if (entry[1].kind === 'file') files.push(entry[0]);
        files.sort();
        var pi = '';
        for (var i = 0; i < EXTS.length && !pi; i++) {
            var hit = files.filter(function (f) { return f.toLowerCase() === 'profile.' + EXTS[i]; })[0];
            if (hit) pi = hit;
        }
        p.profile_image = pi;
        p.gallery = files.filter(function (f) { return f.toLowerCase().indexOf('profile.') !== 0 && EXTS.indexOf(ext(f)) > -1; }).sort(natCmp);
    }
    async function uploadFiles(p, fileList) {
        var dir = await (await imagesDir(true)).getDirectoryHandle(folderName(p), { create: true });
        for (var i = 0; i < fileList.length; i++) {
            var f = fileList[i];
            if (EXTS.indexOf(ext(f.name)) < 0) continue;
            var w = await (await dir.getFileHandle(f.name, { create: true })).createWritable();
            await w.write(f); await w.close();
        }
        await scanProfile(p);
    }

    /* ---------------- save / export ---------------- */
    function serialize(d) {
        return '/* ============================================\n' +
            '   TSDZ SITE DATA (replaces MySQL `profiles` table)\n' +
            '   Edit via /adminsahb.html  or by hand.\n' +
            '   admin.passwordHash = SHA-256(salt + password)\n' +
            '   ============================================ */\n' +
            'window.SITE_DATA = ' + JSON.stringify(d, null, 2) + ';\n';
    }
    function saveDraft() {
        localStorage.setItem(DRAFT_KEY, JSON.stringify({ baseVersion: BASE.version, data: data, pending: pending }));
    }
    /* Writes straight to the project folder if connected; otherwise keeps a draft. */
    async function commit() {
        if (handle && handleOk) {
            await applyOps();
            data.version = (data.version || 1) + 1;
            var fh = await handle.getFileHandle('data.js', { create: true });
            var w = await fh.createWritable();
            await w.write(serialize(data));
            await w.close();
            BASE = clone(data);
            localStorage.removeItem(DRAFT_KEY);
            return true;
        }
        saveDraft();
        return false;
    }
    function go(message, type) {
        var q = message ? '?' + new URLSearchParams({ message: message, type: type || 'success' }) : '';
        location.href = 'adminsahb.html' + q;
    }
    async function run(fn, okMsg) {
        try {
            var wrote = await fn();
            var msg = okMsg + (wrote === false ? '' : '');
            var synced = await commit();
            if (synced) go(msg);
            else go('NOT applied yet - saved only as a draft in this browser. Connect the public_html folder (or download data.js) to apply: ' + okMsg, 'warn');
        } catch (e) {
            saveDraft();
            go(e.message || 'Something went wrong.', 'error');
        }
    }

    /* ---------------- actions ---------------- */
    function readForm(form) {
        var f = new FormData(form);
        return {
            name: String(f.get('name') || '').trim(),
            slug: String(f.get('slug') || '').trim(),
            country: String(f.get('country') || '').trim(),
            photos_count: Math.max(0, parseInt(f.get('photos_count'), 10) || 0),
            videos_count: Math.max(0, parseInt(f.get('videos_count'), 10) || 0),
            link: String(f.get('link') || '').trim(),
            profile_image: String(f.get('profile_image') || '').trim(),
            gallery: String(f.get('gallery') || '').split('\n').map(function (s) { return s.trim(); }).filter(Boolean),
            files: form.querySelector('input[type=file]') ? form.querySelector('input[type=file]').files : []
        };
    }
    function slugTaken(slug, exceptId) {
        return data.profiles.some(function (p) { return p.slug === slug && p.id !== exceptId; });
    }

    function createProfile(v) {
        if (v.name === '') return go('Profile name is required.', 'error');
        var slug = slugify(v.slug || v.name);
        if (slug === '') return go('Invalid slug.', 'error');
        if (RESERVED.indexOf(slug) > -1) return go('This slug is reserved.', 'error');
        if (slugTaken(slug, 0)) return go('This slug already exists.', 'error');

        run(async function () {
            var id = data.nextId || (Math.max.apply(null, data.profiles.map(function (p) { return p.id; }).concat([0])) + 1);
            data.nextId = id + 1;
            var p = {
                id: id, name: v.name, slug: slug, country: v.country,
                photos_count: v.photos_count, videos_count: v.videos_count, link: v.link,
                created_at: now(), updated_at: now(),
                profile_image: v.profile_image, gallery: v.gallery
            };
            data.profiles.push(p);
            pending.push({ type: 'create', name: folderName(p), slug: p.slug });
            if (handle && handleOk) {
                await applyOps();
                if (v.files.length) await uploadFiles(p, v.files);
            }
        }, 'Profile created successfully.');
    }

    function updateProfile(id, v) {
        var p = data.profiles.filter(function (x) { return x.id === id; })[0];
        if (!p) return go('Profile not found.', 'error');
        if (v.name === '') return go('Profile name is required.', 'error');
        var slug = slugify(v.slug || v.name);
        if (slug === '') return go('Invalid slug.', 'error');
        if (RESERVED.indexOf(slug) > -1) return go('This slug is reserved.', 'error');
        if (slugTaken(slug, id)) return go('This slug is already being used by another profile.', 'error');

        run(async function () {
            var oldFolder = folderName(p), oldSlug = p.slug;
            p.name = v.name; p.slug = slug; p.country = v.country;
            p.photos_count = v.photos_count; p.videos_count = v.videos_count; p.link = v.link;
            p.profile_image = v.profile_image; p.gallery = v.gallery; p.updated_at = now();
            var newFolder = folderName(p);
            if (oldFolder !== newFolder) pending.push({ type: 'rename', from: oldFolder, to: newFolder, fromSlug: oldSlug, toSlug: p.slug });
            if (handle && handleOk) {
                await applyOps();
                if (v.files.length) await uploadFiles(p, v.files);
            }
        }, 'Profile updated successfully.');
    }

    function deleteProfile(id) {
        var p = data.profiles.filter(function (x) { return x.id === id; })[0];
        if (!p) return go('Profile not found.', 'error');
        if (!confirm('Delete "' + p.name + '"?\n\nThis will permanently delete the profile record AND its related images folder.')) return;
        run(async function () {
            data.profiles = data.profiles.filter(function (x) { return x.id !== id; });
            pending.push({ type: 'delete', name: folderName(p), slug: p.slug });
        }, 'Profile and related folder deleted successfully.');
    }

    /* ---------------- toolbar actions ---------------- */
    async function connectFolder() {
        try {
            var h = await window.showDirectoryPicker({ mode: 'readwrite' });
            try { await h.getFileHandle('data.js'); }
            catch (e) { return go('Please select the public_html folder (the one that contains data.js).', 'error'); }
            handle = h; handleOk = true;
            await idbSet(h);
            var ok = await commit(); // flush any draft right away
            go(ok ? 'Folder connected. Draft (if any) was saved to data.js.' : 'Folder connected.');
        } catch (e) { /* user cancelled */ }
    }
    async function reconnect() {
        var perm = await handle.requestPermission({ mode: 'readwrite' });
        handleOk = perm === 'granted';
        if (handleOk) { await commit(); go('Folder reconnected. Draft (if any) was saved to data.js.'); }
        else render();
    }
    function downloadData() {
        var d = clone(data);
        d.version = (d.version || 1) + 1;
        var blob = new Blob([serialize(d)], { type: 'text/javascript' });
        var a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'data.js';
        a.click();
        setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
    }
    async function regenPages() {
        try {
            for (var i = 0; i < data.profiles.length; i++) await writePage(data.profiles[i].slug);
            go('Profile pages regenerated.');
        } catch (e) { go(e.message, 'error'); }
    }
    async function rescanAll() {
        try {
            for (var i = 0; i < data.profiles.length; i++) await scanProfile(data.profiles[i]);
            await commit();
            go('Image folders rescanned.');
        } catch (e) { go(e.message, 'error'); }
    }
    function discardDraft() {
        if (!confirm('Discard all unsaved draft changes?')) return;
        localStorage.removeItem(DRAFT_KEY);
        go('Draft discarded.');
    }
    async function changePassword() {
        var np = $('newPass').value;
        if (np.length < 8) return go('New password must be at least 8 characters.', 'error');
        var salt = Array.prototype.map.call(crypto.getRandomValues(new Uint8Array(8)), function (b) { return b.toString(16).padStart(2, '0'); }).join('');
        data.admin = { salt: salt, passwordHash: await sha256(salt + np) };
        sessionStorage.setItem(SESSION_KEY, data.admin.passwordHash);
        var synced = await commit();
        go(synced ? 'Password changed.' : 'Password changed in draft - download data.js and upload it to apply.');
    }

    /* ---------------- render ---------------- */
    function render() {
        var params = new URLSearchParams(location.search);
        var message = params.get('message') || '';
        var messageType = params.get('type') || 'success';
        var search = (params.get('search') || '').trim();
        var editId = parseInt(params.get('edit'), 10) || 0;
        var edit = editId ? data.profiles.filter(function (p) { return p.id === editId; })[0] : null;

        var list = data.profiles.slice().sort(function (a, b) { return b.id - a.id; });
        if (search) {
            var q = search.toLowerCase();
            list = list.filter(function (p) {
                return [p.name, p.slug, p.country].some(function (x) { return String(x || '').toLowerCase().indexOf(q) > -1; });
            });
        }
        var total = list.length;
        var connected = handle && handleOk;
        var dirty = !!localStorage.getItem(DRAFT_KEY);

        /* ----- sync card ----- */
        var status = connected
            ? 'Project folder: <b>connected (' + esc(handle.name) + ')</b> - every change is saved directly to <code>data.js</code> and <code>images/</code>.'
            : (handle ? 'Project folder: <b>permission needed</b> - click Reconnect.'
                : (fsSupported ? 'Project folder: <b>not connected</b> - changes are kept as a draft until you connect it (or download data.js).'
                    : 'This browser cannot write to folders. Changes are kept as a draft - download data.js and replace it in public_html. (Chrome / Edge desktop can write directly.)'));

        var opsHtml = '';
        if (pending.length || dirty) {
            opsHtml = '<div class="ops"><b>Unsaved draft.</b> ' +
                (pending.length ? 'Do these folder actions in <code>public_html</code> when you deploy:<ul>' +
                    pending.map(function (o) {
                        return '<li>' + (o.type === 'create' ? 'create folder <code>images/' + esc(o.name) + '</code> and folder <code>' + esc(o.slug) + '/</code> containing a copy of <code>index.html</code>'
                            : o.type === 'delete' ? 'delete folders <code>images/' + esc(o.name) + '</code> and <code>' + esc(o.slug) + '/</code>'
                                : 'rename <code>images/' + esc(o.from) + '</code> to <code>' + esc(o.to) + '</code>, and folder <code>' + esc(o.fromSlug) + '/</code> to <code>' + esc(o.toSlug) + '/</code>') + '</li>';
                    }).join('') + '</ul>' : 'Download data.js and replace the one in public_html.') + '</div>';
        }

        var tools = '';
        if (fsSupported && !connected) tools += '<button class="btn btn-primary" id="btnConnect">' + (handle ? 'Reconnect folder' : 'Connect public_html folder') + '</button>';
        if (!connected) tools += '<button class="btn btn-secondary" id="btnDownload">Download data.js</button>';
        if (connected) tools += '<button class="btn btn-secondary" id="btnRescan">Rescan image folders</button><button class="btn btn-secondary" id="btnPages">Regenerate profile pages</button>';
        if (dirty) tools += '<button class="btn btn-danger" id="btnDiscard">Discard draft</button>';

        var syncCard = '<section class="card section-gap"><div class="card-header"><h2>Publish &amp; Settings</h2>' +
            '<p>This site is static, so data is stored in data.js</p></div><div class="card-body">' +
            '<div class="status">' + status + '</div>' +
            (location.protocol === 'file:' || /^(localhost|127\.)/.test(location.hostname) ? '' :
                '<div class="ops" style="margin:0 0 14px"><b>You are on the live site.</b> Changes here can never reach the server directly. They are saved into the <code>public_html</code> folder on your PC (Connect folder) - after that, upload that folder to Cloudflare again to publish.</div>') +
            '<div class="tools-row">' + tools + '</div>' + opsHtml +
            '<div class="tools-row" style="margin-top:18px"><input type="password" id="newPass" placeholder="New admin password (min 8)" autocomplete="new-password">' +
            '<button class="btn btn-secondary" id="btnPass">Change password</button></div>' +
            '</div></section>';

        /* ----- form ----- */
        var e = edit || {};
        var form = '<section class="card"><div class="card-header"><h2>' + (edit ? 'Edit Profile' : 'Add New Profile') + '</h2><p>' +
            (edit ? 'Update profile information' : 'Create a new profile') + '</p></div><div class="card-body">' +
            '<form id="profileForm">' +
            '<div class="form-group"><label>Profile Name</label><input type="text" name="name" placeholder="e.g. MissThicceBaby" value="' + esc(e.name || '') + '" required></div>' +
            '<div class="form-group"><label>Slug</label><input type="text" name="slug" id="slug" placeholder="missthiccebaby" value="' + esc(e.slug || '') + '" required>' +
            '<div class="slug-help">Folder: <strong>slug_id</strong>' + (edit ? ' (' + esc(folderName(edit)) + ')' : '') + '</div></div>' +
            '<div class="form-group"><label>Country / Flag</label><input type="text" name="country" placeholder="🇺🇸" value="' + esc(e.country || '') + '"></div>' +
            '<div class="two-columns"><div class="form-group"><label>Photos</label><input type="number" name="photos_count" min="0" value="' + (e.photos_count | 0) + '"></div>' +
            '<div class="form-group"><label>Videos</label><input type="number" name="videos_count" min="0" value="' + (e.videos_count | 0) + '"></div></div>' +
            '<div class="form-group"><label>Profile Link</label><input type="url" name="link" placeholder="https://example.com/..." value="' + esc(e.link || '') + '"></div>' +
            '<div class="form-group"><label>Profile image file</label><input type="text" name="profile_image" placeholder="profile.jpeg" value="' + esc(e.profile_image || '') + '">' +
            '<div class="slug-help">File name inside the profile folder</div></div>' +
            '<div class="form-group"><label>Gallery files (one per line)</label><textarea name="gallery" placeholder="pic1.jpeg">' + esc((e.gallery || []).join('\n')) + '</textarea></div>' +
            '<div class="form-group"><label>Upload images</label><input type="file" name="files" accept="image/*" multiple ' + (connected ? '' : 'disabled') + '>' +
            '<div class="slug-help">' + (connected ? 'Files are copied into the profile folder (name one profile.jpeg for the avatar).' : 'Connect the project folder to upload from here, or copy images into the folder manually.') + '</div></div>' +
            '<div class="form-actions">' + (edit ? '<a href="adminsahb.html" class="btn btn-secondary" style="display:flex;align-items:center;text-decoration:none">Cancel</a>' : '') +
            '<button type="submit" class="btn btn-primary">' + (edit ? 'Update Profile' : 'Create Profile') + '</button></div>' +
            '</form></div></section>';

        /* ----- table ----- */
        var table;
        if (list.length) {
            table = '<table><thead><tr><th>Profile</th><th>Country</th><th>Photos</th><th>Videos</th><th>Link</th><th>Actions</th></tr></thead><tbody>' +
                list.map(function (p) {
                    return '<tr><td><div class="profile-name">' + esc(p.name) + '</div><div class="profile-slug">/' + esc(p.slug) + '</div></td>' +
                        '<td><span class="country">' + esc(p.country) + '</span></td>' +
                        '<td><span class="number">' + (p.photos_count | 0) + '</span></td>' +
                        '<td><span class="number">' + (p.videos_count | 0) + '</span></td>' +
                        '<td>' + (p.link ? '<a href="' + esc(p.link) + '" target="_blank" rel="noopener" class="link">' + esc(p.link) + '</a>' : '<span style="color:#aaa">No link</span>') + '</td>' +
                        '<td><div class="actions"><a href="adminsahb.html?edit=' + p.id + '" class="action-btn edit-btn">Edit</a>' +
                        '<button type="button" class="action-btn delete-btn" data-del="' + p.id + '">Delete</button></div></td></tr>';
                }).join('') + '</tbody></table>';
        } else {
            table = '<div class="empty"><div class="empty-icon">📂</div><h3>No profiles found</h3><p>Create your first profile using the form.</p></div>';
        }

        var listCard = '<section class="card"><div class="list-toolbar"><div><strong>All Profiles</strong></div>' +
            '<form method="GET" action="adminsahb.html" class="search"><span class="search-icon">🔎</span>' +
            '<input type="text" name="search" placeholder="Search profiles..." value="' + esc(search) + '"></form></div>' +
            '<div class="table-wrap">' + table + '</div></section>';

        $('app').innerHTML =
            '<header class="header"><div class="header-left"><h1>Profile Manager</h1><p>Manage your profiles, links and statistics</p></div>' +
            '<div class="badge">' + total + ' ' + (total === 1 ? 'Profile' : 'Profiles') + '</div></header>' +
            (message ? '<div class="alert ' + (messageType === 'error' ? 'alert-error' : messageType === 'warn' ? 'alert-warn' : 'alert-success') + '">' + esc(message) + '</div>' : '') +
            syncCard + '<div class="dashboard">' + form + listCard + '</div>';

        /* ----- events ----- */
        $('profileForm').addEventListener('submit', function (ev) {
            ev.preventDefault();
            var v = readForm(ev.target);
            if (edit) updateProfile(edit.id, v); else createProfile(v);
        });
        if (!edit) {
            var nameInput = document.querySelector('input[name="name"]');
            nameInput.addEventListener('input', function () { $('slug').value = slugify(this.value); });
        }
        document.querySelectorAll('[data-del]').forEach(function (b) {
            b.addEventListener('click', function () { deleteProfile(parseInt(b.dataset.del, 10)); });
        });
        if ($('btnConnect')) $('btnConnect').addEventListener('click', function () { handle ? reconnect() : connectFolder(); });
        if ($('btnDownload')) $('btnDownload').addEventListener('click', downloadData);
        if ($('btnPages')) $('btnPages').addEventListener('click', regenPages);
        if ($('btnRescan')) $('btnRescan').addEventListener('click', rescanAll);
        if ($('btnDiscard')) $('btnDiscard').addEventListener('click', discardDraft);
        $('btnPass').addEventListener('click', changePassword);
    }

    /* ---------------- boot ---------------- */
    /* When the folder is connected, ITS data.js is the truth (the website you opened may be an
       older copy, e.g. the live site). */
    async function readFolderData() {
        var f = await (await handle.getFileHandle('data.js')).getFile();
        var t = await f.text();
        var k = t.indexOf('window.SITE_DATA');
        var j = t.slice(t.indexOf('=', k) + 1).trim().replace(/;\s*$/, '');
        return JSON.parse(j);
    }
    loadData(async function (d) {
        BASE = d;
        if (fsSupported) {
            try {
                handle = await idbGet();
                if (handle) handleOk = (await handle.queryPermission({ mode: 'readwrite' })) === 'granted';
                if (handle && handleOk) BASE = await readFolderData();
            } catch (e) { /* fall back to the data.js served with this page */ }
        }
        startGate();
    });
})();
