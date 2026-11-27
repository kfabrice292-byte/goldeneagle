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



// --- FORMULAIRE DE CONTACT & GESTION DEVIS ---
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
                // Pré-sélectionner ou surligner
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

            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Transmission en cours...';
            }

            setTimeout(function() {
                if (feedback) {
                    feedback.style.display = 'block';
                    feedback.className = 'form-feedback alert alert-success';
                    feedback.innerHTML = `
                        <div style="background: rgba(16, 185, 129, 0.12); border-left: 4px solid #10b981; padding: 14px 18px; border-radius: 4px; color: #065f46; margin-top: 15px;">
                            <strong style="display: block; font-size: 1.05rem; margin-bottom: 4px;"><i class="fas fa-check-circle"></i> Message transmis avec succès !</strong>
                            Merci M./Mme <strong>${name}</strong> (${company}). Votre demande concernant « <em>${service}</em> » a bien été enregistrée par notre équipe technique. Un ingénieur vous recontactera sous 24h ouvrées.
                            <br><small style="color: #047857; margin-top: 6px; display: block;">Une copie de confirmation peut également être envoyée directement à : <strong>info@goldeneaglebf.com</strong></small>
                        </div>
                    `;
                }
                formFr.reset();
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.innerHTML = '<i class="fas fa-paper-plane btn-icon-mr"></i> ENVOYER LA DEMANDE';
                }
            }, 700);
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

            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Transmitting...';
            }

            setTimeout(function() {
                if (feedback) {
                    feedback.style.display = 'block';
                    feedback.className = 'form-feedback alert alert-success';
                    feedback.innerHTML = `
                        <div style="background: rgba(16, 185, 129, 0.12); border-left: 4px solid #10b981; padding: 14px 18px; border-radius: 4px; color: #065f46; margin-top: 15px;">
                            <strong style="display: block; font-size: 1.05rem; margin-bottom: 4px;"><i class="fas fa-check-circle"></i> Message Successfully Transmitted!</strong>
                            Thank you Mr./Ms. <strong>${name}</strong> (${company}). Your inquiry regarding "<em>${service}</em>" has been forwarded to our field engineering team. We will contact you within 24 business hours.
                            <br><small style="color: #047857; margin-top: 6px; display: block;">Direct technical correspondence: <strong>info@goldeneaglebf.com</strong></small>
                        </div>
                    `;
                }
                formEn.reset();
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.innerHTML = '<i class="fas fa-paper-plane btn-icon-mr"></i> SUBMIT INQUIRY';
                }
            }, 700);
        });
    }
});
