/* Footer + policy modal + 18+ age gate (was footer.php) */
(function () {
    var FOOTER_HTML = `
<div class="age-gate" id="ageGate">
    <div class="age-box">
        <div class="age-icon">18+</div>

        <h2>Age Verification</h2>

        <p>
            This website contains adult-oriented content.
            You must be at least 18 years old to enter.
            Are you 18 or older?
        </p>

        <div class="age-buttons">
            <button class="age-yes" id="ageYes">
                YES, I AM 18+
            </button>

            <button class="age-no" id="ageNo">
                NO, I AM UNDER 18
            </button>
        </div>
    </div>
</div>
<footer class="site-footer">
    <div class="site-footer-inner">
        <div class="footer-brand">
            <span class="footer-brand-name">TSDZ</span>
            <p>© ${new Date().getFullYear()} All Rights Reserved.</p>
        </div>

        <div class="footer-links">
            <button type="button" data-policy="dmca">DMCA</button>
            <button type="button" data-policy="privacy">Privacy Policy</button>
            <button type="button" data-policy="terms">Terms of Service</button>
            <button type="button" data-policy="support">Support</button>
        </div>
    </div>
</footer>

<!-- Policy Modal -->
<div class="footer-modal" id="footerModal" aria-hidden="true">
    <div class="footer-backdrop" data-close-modal></div>

    <div class="footer-modal-panel" role="dialog"
         aria-modal="true" aria-labelledby="footerModalTitle">

        <button class="footer-close" type="button"
                aria-label="Close" data-close-modal>&times;</button>

        <h2 id="footerModalTitle"></h2>
        <div class="footer-modal-content" id="footerModalContent"></div>
    </div>
</div>
`;
    var FOOTER_CSS = `
.site-footer {
	border-radius: 20px;
    position: relative;
    overflow: hidden;
    margin-top: 50px;
    padding: 30px 22px;
    color: #aaa9c0;
    background:
        radial-gradient(ellipse at 15% 0%, rgba(121,29,232,.17), transparent 45%),
        radial-gradient(ellipse at 90% 100%, rgba(240,0,155,.12), transparent 40%),
        #090914;
    border: 1px solid rgba(240,0,155,.30);
    font-family: inherit;
}

.site-footer::before {
    content: "";
    position: absolute;
    top: 0;
    left: 50%;
    width: 60%;
    height: 1px;
    transform: translateX(-50%);
    background: linear-gradient(90deg, transparent, #f0009b, #791de8, transparent);
    box-shadow: 0 0 15px #f0009b;
}

.site-footer-inner {
    max-width: 1200px;
    margin: auto;
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: 20px;
}

.footer-brand-name {
    color: #fff;
    font-size: 17px;
    font-weight: 800;
    letter-spacing: .5px;
}

.footer-brand p {
    margin: 7px 0 0;
    font-size: 12px;
    color: #8988a2;
}

.footer-links {
    display: flex;
    gap: 10px;
    flex-wrap: wrap;
}

.footer-links button {
    padding: 9px 14px;
    border: 1px solid rgba(121,29,232,.4);
    border-radius: 8px;
    color: #d9d7e9;
    background: #121225;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
    transition: .25s ease;
}

.footer-links button:hover {
    color: #fff;
    border-color: #f0009b;
    background: linear-gradient(110deg, #f0009b33, #791de833);
    box-shadow: 0 0 18px #f0009b22;
    transform: translateY(-3px);
}

/* Modal */
.footer-modal {
    position: fixed;
    inset: 0;
    z-index: 99999;
    display: flex;
    align-items: flex-end;
    justify-content: center;
    visibility: hidden;
    pointer-events: none;
}

.footer-modal.active {
    visibility: visible;
    pointer-events: auto;
}

.footer-backdrop {
    position: absolute;
    inset: 0;
    background: rgba(3,3,12,.80);
    backdrop-filter: blur(5px);
    opacity: 0;
    transition: opacity .3s ease;
}

.footer-modal.active .footer-backdrop {
    opacity: 1;
}

.footer-modal-panel {
    position: relative;
    width: min(100%, 780px);
    max-height: 82vh;
    overflow-y: auto;
    padding: 30px;
    color: #e8e7f3;
    background:
        radial-gradient(ellipse at top right, #791de833, transparent 45%),
        linear-gradient(145deg, #171329, #111123 70%, #1c1228);
    border: 1px solid #f0009b55;
    border-radius: 22px 22px 0 0;
    box-shadow: 0 -15px 55px #0009;
    transform: translateY(105%);
    transition: transform .38s cubic-bezier(.2,.75,.25,1);
}

.footer-modal.active .footer-modal-panel {
    transform: translateY(0);
}

.footer-modal-panel h2 {
    margin: 0 45px 22px 0;
    color: #fff;
    font-size: 25px;
    font-weight: 800;
}

.footer-modal-panel h2::after {
    content: "";
    display: block;
    width: 55px;
    height: 3px;
    margin-top: 12px;
    border-radius: 5px;
    background: linear-gradient(90deg, #f0009b, #791de8);
}

.footer-modal-content {
    color: #bdbbd0;
    font-size: 14px;
    line-height: 1.8;
    overflow-wrap: anywhere;
}

.footer-modal-content strong {
    color: #ff43b5;
}

.footer-close {
    position: absolute;
    top: 20px;
    right: 20px;
    width: 38px;
    height: 38px;
    border: 1px solid #f0009b55;
    border-radius: 10px;
    background: #19192e;
    color: #fff;
    font-size: 25px;
    cursor: pointer;
    transition: .2s;
}

.footer-close:hover {
    background: linear-gradient(135deg, #f0009b, #791de8);
    transform: rotate(90deg);
}

@media(max-width: 650px) {
    .site-footer-inner {
        justify-content: center;
        text-align: center;
    }

    .footer-links {
        justify-content: center;
    }

    .footer-modal-panel {
        padding: 26px 20px;
        border-radius: 18px 18px 0 0;
    }
}

@media(prefers-reduced-motion: reduce) {
    .footer-modal-panel,
    .footer-backdrop,
    .footer-links button {
        transition: none;
    }
}

	/* 18+ Age Verification */
.age-gate {
    position: fixed;
    inset: 0;
    z-index: 1000000;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 20px;
    background: rgba(5, 5, 16, .96);
    backdrop-filter: blur(12px);
}

.age-gate.hidden {
    display: none;
}

.age-box {
    width: 100%;
    max-width: 430px;
    padding: 38px 28px;
    text-align: center;
    background: linear-gradient(145deg, #171329, #111123);
    border: 1px solid rgba(240, 0, 155, .45);
    border-radius: 20px;
    box-shadow: 0 0 45px rgba(121, 29, 232, .2);
}

.age-icon {
    width: 75px;
    height: 75px;
    display: grid;
    place-items: center;
    margin: 0 auto 20px;
    border-radius: 50%;
    color: white;
    font-size: 27px;
    font-weight: 900;
    background: linear-gradient(135deg, #f0009b, #791de8);
    box-shadow: 0 0 25px rgba(240, 0, 155, .3);
}

.age-box h2 {
    color: #fff;
    font-size: 25px;
    margin: 0 0 12px;
}

.age-box p {
    color: #bdbbd0;
    font-size: 14px;
    line-height: 1.7;
    margin-bottom: 25px;
}

.age-buttons {
    display: flex;
    gap: 12px;
}

.age-buttons button {
    flex: 1;
    padding: 13px 10px;
    border-radius: 9px;
    font-weight: 700;
    font-size: 13px;
    cursor: pointer;
    transition: .25s;
}

.age-yes {
    color: #fff;
    border: none;
    background: linear-gradient(110deg, #f0009b, #791de8);
}

.age-no {
    color: #ddd;
    border: 1px solid #55506b;
    background: #1b1930;
}

.age-buttons button:hover {
    transform: translateY(-3px);
    box-shadow: 0 5px 20px rgba(240, 0, 155, .2);
}

@media(max-width: 420px) {
    .age-box { padding: 30px 18px; }
    .age-buttons { flex-direction: column; }
}
`;

    window.renderFooter = function (mount) {
        if (!document.getElementById('footerStyle')) {
            var st = document.createElement('style');
            st.id = 'footerStyle';
            st.textContent = FOOTER_CSS;
            document.head.appendChild(st);
        }
        mount.innerHTML = FOOTER_HTML;
        window.initFooter();
    };

    window.initFooter = function () {

(function () {
    const modal = document.getElementById('footerModal');
    const title = document.getElementById('footerModalTitle');
    const content = document.getElementById('footerModalContent');

    const policies = {
        dmca: {
            title: 'DMCA Policy',
            html: `
                <p>We respect the intellectual property rights of others.</p>
                <p>If you believe that content on this website infringes
                your copyright, please contact us with the relevant details
                and the URL of the material.</p>
                <p><strong>Contact:</strong> totarammeghwar098@gmail.com</p>
            `
        },
        privacy: {
            title: 'Privacy Policy',
            html: `
                <p>We respect your privacy and are committed to protecting
                information collected through this website.</p>
                <p>Information may be collected when you contact us,
                use website features, or interact with our services.</p>
                <p>Cookies, analytics and third-party services may be used
                depending on the features enabled on this website.</p>
                <p>For privacy questions, contact:
                <strong>totarammeghwar098@gmail.com</strong></p>
            `
        },
        terms: {
            title: 'Terms of Service',
            html: `
                <p>By accessing this website, you agree to use it lawfully
                and responsibly.</p>
                <p>You must not misuse website content, attempt unauthorized
                access, or interfere with website operations.</p>
                <p>Website content and services may change without prior notice.</p>
                <p>For questions, contact:
                <strong>totarammeghwar098@gmail.com</strong></p>
            `
        },
        support: {
            title: 'Contact Support',
            html: `
                <p>Need help or have a question? We are happy to assist.</p>
                <p><strong>Email:</strong> totarammeghwar098@gmail.com</p>
                <p>Please include a clear description of your issue
                when contacting support.</p>
            `
        }
    };

    function openModal(key) {
        const policy = policies[key];
        if (!policy) return;

        title.textContent = policy.title;
        content.innerHTML = policy.html;
        modal.classList.add('active');
        modal.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
    }

    function closeModal() {
        modal.classList.remove('active');
        modal.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
    }

    document.querySelectorAll('[data-policy]').forEach(button => {
        button.addEventListener('click', () => {
            openModal(button.dataset.policy);
        });
    });

    modal.querySelectorAll('[data-close-modal]').forEach(button => {
        button.addEventListener('click', closeModal);
    });

    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && modal.classList.contains('active')) {
            closeModal();
        }
    });

	// 18+ Age Verification
const ageGate = document.getElementById('ageGate');
const ageYes = document.getElementById('ageYes');
const ageNo = document.getElementById('ageNo');

const verifiedUntil = Number(
    localStorage.getItem('site_age_verified_until') || 0
);

if (verifiedUntil > Date.now()) {
    ageGate.classList.add('hidden');
} else {
    ageGate.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
}

ageYes.addEventListener('click', function () {
    localStorage.setItem(
        'site_age_verified_until',
        Date.now() + (30 * 24 * 60 * 60 * 1000)
    );

    ageGate.classList.add('hidden');
    document.body.style.overflow = '';
});

ageNo.addEventListener('click', function () {
    document.body.innerHTML = `
        <div style="
            min-height:100vh;
            display:flex;
            align-items:center;
            justify-content:center;
            text-align:center;
            padding:20px;
            background:#090914;
            color:white;
            font-family:Arial,sans-serif;
        ">
            <div>
                <h2>Access Denied</h2>
                <p>You must be 18 or older to access this website.</p>
                <button onclick="window.location.replace('about:blank')"
                    style="
                        padding:12px 25px;
                        border:0;
                        border-radius:8px;
                        color:white;
                        background:linear-gradient(110deg,#f0009b,#791de8);
                        cursor:pointer;
                    ">
                    Leave Website
                </button>
            </div>
        </div>
    `;
});
})();

    };
})();
