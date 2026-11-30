document.addEventListener("DOMContentLoaded", () => {
    const navSwitch = document.getElementById("nav-switch");
    const navMenu = document.getElementById("nav-menu");

    if (navSwitch && navMenu) {
        navSwitch.addEventListener("click", () => {
            navSwitch.classList.toggle("active");
            navMenu.classList.toggle("active");
        });
        
        // Close menu when a link is clicked (especially important for mobile and anchor links)
        const navLinks = navMenu.querySelectorAll("a");
        navLinks.forEach(link => {
            link.addEventListener("click", () => {
                navSwitch.classList.remove("active");
                navMenu.classList.remove("active");
            });
        });
    }

    // Map Filtering Logic
    const filterBtns = document.querySelectorAll('.mapa-filtre button');
    const mapDots = document.querySelectorAll('.map-dot');
    const cifraBases = document.getElementById('cifra-bases');
    const cifraOps = document.getElementById('cifra-ops');
    
    if (filterBtns.length > 0) {
        filterBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                // Remove active from all
                document.querySelectorAll('.mapa-filtre li').forEach(li => li.classList.remove('active'));
                if (btn.parentElement) {
                    btn.parentElement.classList.add('active');
                }
                
                const filter = btn.getAttribute('data-filter');
                let visibleCount = 0;
                
                mapDots.forEach(dot => {
                    if (filter === 'all' || dot.classList.contains('type-' + filter)) {
                        dot.style.display = 'block';
                        // Trigger reflow for animation restart
                        dot.style.animation = 'none';
                        void dot.offsetWidth; 
                        dot.style.animation = 'pulse-gold 2s infinite';
                        visibleCount++;
                    } else {
                        dot.style.display = 'none';
                    }
                });
                
                // Update numbers based on filter if elements exist
                if (cifraBases && cifraOps) {
                    const baseVal = window.originalBases || '3';
                    const paysVal = window.originalPays || '5';
                    
                    if (filter === 'bases') {
                        cifraBases.textContent = baseVal;
                        cifraOps.textContent = '+' + Math.max(1, parseInt(paysVal) - 2);
                    } else if (filter === 'mmu') {
                        cifraBases.textContent = Math.max(1, parseInt(baseVal) - 1);
                        cifraOps.textContent = '+' + Math.max(1, parseInt(paysVal) - 3);
                    } else {
                        cifraBases.textContent = baseVal;
                        cifraOps.textContent = '+' + paysVal;
                    }
                }
            });
        });
    }
});



// Realisations Interactive Category Filter
document.addEventListener('DOMContentLoaded', function() {
    const filterButtons = document.querySelectorAll('.realisations-filters .filter-btn');
    const cards = document.querySelectorAll('.realisation-industrial-card');

    if (filterButtons.length && cards.length) {
        filterButtons.forEach(btn => {
            btn.addEventListener('click', function() {
                filterButtons.forEach(b => b.classList.remove('active'));
                this.classList.add('active');

                const filterValue = this.getAttribute('data-filter');

                cards.forEach(card => {
                    const cardCategory = card.getAttribute('data-category');
                    if (filterValue === 'all' || cardCategory === filterValue) {
                        card.style.display = 'flex';
                        card.style.opacity = '0';
                        setTimeout(() => {
                            card.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
                            card.style.opacity = '1';
                        }, 50);
                    } else {
                        card.style.display = 'none';
                    }
                });
            });
        });
    }
});



// --- FORMULAIRE DE CONTACT & GESTION DEVIS MULTI-CANAL ---
document.addEventListener('DOMContentLoaded', function() {
    // 1. Détection du paramètre URL (?type=devis ou ?type=quote)
    const urlParams = new URLSearchParams(window.location.search);
    const quoteParam = urlParams.get('type');
    
    const formFr = document.getElementById('goldenContactForm');
    const formEn = document.getElementById('goldenContactFormEn');
    
    if (quoteParam === 'devis' || quoteParam === 'quote') {
        const targetForm = formFr || formEn;
        if (targetForm) {
            setTimeout(() => {
                targetForm.scrollIntoView({ behavior: 'smooth', block: 'center' });
                const serviceSelect = document.getElementById('contactService') || document.getElementById('contactServiceEn');
                if (serviceSelect) {
                    serviceSelect.classList.add('highlight-quote');
                    setTimeout(() => serviceSelect.classList.remove('highlight-quote'), 2000);
                }
                const nameInput = document.getElementById('contactName') || document.getElementById('contactNameEn');
                if (nameInput) nameInput.focus();
            }, 300);
        }
    }

    // Helper pour sauvegarder et transmettre
    function persistInquiry(data) {
        try {
            const list = JSON.parse(localStorage.getItem('golden_eagle_inquiries') || '[]');
            list.unshift({ ...data, id: 'INQ-' + Date.now(), timestamp: new Date().toISOString() });
            localStorage.setItem('golden_eagle_inquiries', JSON.stringify(list));
        } catch (e) {
            console.warn('Storage fallback:', e);
        }

        // Firebase Cloud Firestore sync si disponible
        try {
            if (typeof firebase !== 'undefined' && firebase.apps && firebase.apps.length) {
                firebase.firestore().collection('inquiries').add({
                    ...data,
                    createdAt: firebase.firestore.FieldValue.serverTimestamp(),
                    status: 'new'
                }).then(() => {
                    console.log('Inquiry synchronized with Firestore cloud.');
                }).catch(err => {
                    console.warn('Firestore sync notice:', err.message);
                });
            }
        } catch (e) {
            // Ignorer si SDK non initialisé sur cette page
        }
    }

    // 2. Traitement soumission formulaire FR
    if (formFr) {
        formFr.addEventListener('submit', function(e) {
            e.preventDefault();
            const feedback = document.getElementById('formFeedback');
            const submitBtn = formFr.querySelector('button[type="submit"]');
            
            const name = document.getElementById('contactName').value.trim();
            const company = document.getElementById('contactCompany').value.trim();
            const email = document.getElementById('contactEmail').value.trim();
            const phone = document.getElementById('contactPhone').value.trim();
            const service = document.getElementById('contactService').value;
            const location = document.getElementById('contactLocation').value.trim();
            const message = document.getElementById('contactMessage').value.trim();

            const inquiryData = { name, company, email, phone, service, location, message, lang: 'fr' };
            persistInquiry(inquiryData);

            // Construction liens directs de transmission
            const mailSubject = encodeURIComponent(`DEMANDE DE COTATION - ${company} (${name})`);
            const mailBody = encodeURIComponent(
                `DEMANDE DE COTATION TECHNIQUE - GOLDEN EAGLE SARL
` +
                `-----------------------------------------------------
` +
                `Nom & Prénom : ${name}
` +
                `Entreprise / Mine : ${company}
` +
                `Email : ${email}
` +
                `Téléphone : ${phone}
` +
                `Prestation : ${service}
` +
                `Localisation : ${location || 'Burkina Faso'}

` +
                `Description du besoin :
${message}
` +
                `-----------------------------------------------------
` +
                `Envoyé depuis le site officiel goldeneaglebf.com`
            );
            const mailtoLink = `mailto:info@goldeneaglebf.com?subject=${mailSubject}&body=${mailBody}`;
            const waText = encodeURIComponent(
                `*DEMANDE DE COTATION — GOLDEN EAGLE SARL*
` +
                `Client : ${name} (${company})
` +
                `Service : ${service}
` +
                `Site : ${location || 'Burkina Faso'}
` +
                `Tél : ${phone} | Email : ${email}

` +
                `*Besoin :* ${message}`
            );
            const waLink = `https://wa.me/22625375333?text=${waText}`;

            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Transmission en cours...';
            }

            setTimeout(function() {
                if (feedback) {
                    feedback.style.display = 'block';
                    feedback.className = 'form-feedback alert alert-success';
                    feedback.innerHTML = `
                        <div style="background: rgba(16, 185, 129, 0.12); border-left: 4px solid #10b981; padding: 18px 20px; border-radius: 6px; color: #065f46; margin-top: 20px; box-shadow: 0 4px 15px rgba(0,0,0,0.05);">
                            <strong style="display: block; font-size: 1.1rem; margin-bottom: 6px; color: #047857;"><i class="fas fa-check-circle"></i> Demande enregistrée avec succès !</strong>
                            Merci M./Mme <strong>${name}</strong> (${company}). Votre demande concernant « <em>${service}</em> » a été enregistrée et transmise à notre direction technique.
                            <div style="margin-top: 14px; padding-top: 12px; border-top: 1px solid rgba(16, 185, 129, 0.25); display: flex; flex-wrap: wrap; gap: 10px; align-items: center;">
                                <a href="${mailtoLink}" class="btn btn-gold" style="font-size: 0.85rem; padding: 8px 16px; border-radius: 4px; text-decoration: none; color: #0f172a; font-weight: 700; display: inline-flex; align-items: center; gap: 6px;">
                                    <i class="fas fa-envelope-open-text"></i> Ouvrir un double dans ma messagerie
                                </a>
                                <a href="${waLink}" target="_blank" rel="noopener noreferrer" style="background: #25D366; color: #ffffff; font-size: 0.85rem; padding: 8px 16px; border-radius: 4px; text-decoration: none; font-weight: 700; display: inline-flex; align-items: center; gap: 6px;">
                                    <i class="fab fa-whatsapp"></i> Confirmer par WhatsApp (+226 25 37 53 33)
                                </a>
                            </div>
                        </div>
                    `;
                }
                formFr.reset();
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.innerHTML = '<i class="fas fa-paper-plane btn-icon-mr"></i> ENVOYER LA DEMANDE';
                }
            }, 600);
        });
    }

    // 3. Traitement soumission formulaire EN
    if (formEn) {
        formEn.addEventListener('submit', function(e) {
            e.preventDefault();
            const feedback = document.getElementById('formFeedbackEn');
            const submitBtn = formEn.querySelector('button[type="submit"]');
            
            const name = document.getElementById('contactNameEn').value.trim();
            const company = document.getElementById('contactCompanyEn').value.trim();
            const email = document.getElementById('contactEmailEn').value.trim();
            const phone = document.getElementById('contactPhoneEn').value.trim();
            const service = document.getElementById('contactServiceEn').value;
            const location = document.getElementById('contactLocationEn').value.trim();
            const message = document.getElementById('contactMessageEn').value.trim();

            const inquiryData = { name, company, email, phone, service, location, message, lang: 'en' };
            persistInquiry(inquiryData);

            const mailSubject = encodeURIComponent(`QUOTATION INQUIRY - ${company} (${name})`);
            const mailBody = encodeURIComponent(
                `TECHNICAL QUOTATION INQUIRY - GOLDEN EAGLE SARL
` +
                `-----------------------------------------------------
` +
                `Full Name : ${name}
` +
                `Company / Mine : ${company}
` +
                `Email : ${email}
` +
                `Phone : ${phone}
` +
                `Service : ${service}
` +
                `Location : ${location || 'West Africa'}

` +
                `Project Scope & Needs :
${message}
` +
                `-----------------------------------------------------
` +
                `Sent via official portal goldeneaglebf.com`
            );
            const mailtoLink = `mailto:info@goldeneaglebf.com?subject=${mailSubject}&body=${mailBody}`;
            const waText = encodeURIComponent(
                `*QUOTATION INQUIRY — GOLDEN EAGLE SARL*
` +
                `Client : ${name} (${company})
` +
                `Service : ${service}
` +
                `Mine Site : ${location || 'West Africa'}
` +
                `Phone : ${phone} | Email : ${email}

` +
                `*Details :* ${message}`
            );
            const waLink = `https://wa.me/22625375333?text=${waText}`;

            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Transmitting...';
            }

            setTimeout(function() {
                if (feedback) {
                    feedback.style.display = 'block';
                    feedback.className = 'form-feedback alert alert-success';
                    feedback.innerHTML = `
                        <div style="background: rgba(16, 185, 129, 0.12); border-left: 4px solid #10b981; padding: 18px 20px; border-radius: 6px; color: #065f46; margin-top: 20px; box-shadow: 0 4px 15px rgba(0,0,0,0.05);">
                            <strong style="display: block; font-size: 1.1rem; margin-bottom: 6px; color: #047857;"><i class="fas fa-check-circle"></i> Inquiry Registered Successfully!</strong>
                            Thank you Mr./Ms. <strong>${name}</strong> (${company}). Your request regarding "<em>${service}</em>" has been logged and forwarded to our engineering operations desk.
                            <div style="margin-top: 14px; padding-top: 12px; border-top: 1px solid rgba(16, 185, 129, 0.25); display: flex; flex-wrap: wrap; gap: 10px; align-items: center;">
                                <a href="${mailtoLink}" class="btn btn-gold" style="font-size: 0.85rem; padding: 8px 16px; border-radius: 4px; text-decoration: none; color: #0f172a; font-weight: 700; display: inline-flex; align-items: center; gap: 6px;">
                                    <i class="fas fa-envelope-open-text"></i> Open copy in email client
                                </a>
                                <a href="${waLink}" target="_blank" rel="noopener noreferrer" style="background: #25D366; color: #ffffff; font-size: 0.85rem; padding: 8px 16px; border-radius: 4px; text-decoration: none; font-weight: 700; display: inline-flex; align-items: center; gap: 6px;">
                                    <i class="fab fa-whatsapp"></i> Confirm via WhatsApp (+226 25 37 53 33)
                                </a>
                            </div>
                        </div>
                    `;
                }
                formEn.reset();
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.innerHTML = '<i class="fas fa-paper-plane btn-icon-mr"></i> SUBMIT INQUIRY';
                }
            }, 600);
        });
    }
});
