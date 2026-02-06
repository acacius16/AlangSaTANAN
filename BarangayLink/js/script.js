// Main JavaScript for BarangayLink Website

// Document Ready Function
document.addEventListener('DOMContentLoaded', function() {
    console.log('BarangayLink Enhanced Website Loaded');
    
    // Initialize all components
    initNavigation();
    
    // Initialize specific features based on current page
    if (document.querySelector('.document-requests')) {
        initDocumentRequests();
        initStatusChecker();
    }
    
    if (document.querySelector('.eligibility-checker')) {
        initEligibilityChecker();
    }
    
    if (document.querySelector('.skills-exchange')) {
        initSkillsExchange();
    }
    
    if (document.getElementById('contactForm')) {
        initContactForm();
    }
    
    initBackToTop();
    initHeroAnimations();
    initFormValidation();
});

// ======================
// NAVIGATION FUNCTIONS
// ======================

function initNavigation() {
    // Mobile menu toggle
    const mobileMenu = document.getElementById('mobile-menu');
    const navMenu = document.getElementById('nav-menu');
    
    if (mobileMenu && navMenu) {
        mobileMenu.addEventListener('click', function() {
            this.classList.toggle('active');
            navMenu.classList.toggle('active');
            document.body.style.overflow = navMenu.classList.contains('active') ? 'hidden' : '';
        });
    }
    
    // Close mobile menu when clicking a link
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.addEventListener('click', function() {
            if (mobileMenu) mobileMenu.classList.remove('active');
            if (navMenu) navMenu.classList.remove('active');
            document.body.style.overflow = '';
        });
    });
    
    // Smooth scrolling for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            
            // Skip if it's just "#"
            if (href === '#' || href === '#!') return;
            
            // If it's an anchor on the same page
            if (href.startsWith('#') && href !== '#') {
                e.preventDefault();
                
                const targetId = href;
                const targetElement = document.querySelector(targetId);
                
                if (targetElement) {
                    const navHeight = document.querySelector('.navbar')?.offsetHeight || 70;
                    const targetPosition = targetElement.offsetTop - navHeight - 20;
                    
                    window.scrollTo({
                        top: targetPosition,
                        behavior: 'smooth'
                    });
                }
            }
        });
    });
}

// ======================
// DOCUMENT REQUESTS FUNCTIONS
// ======================

function initDocumentRequests() {
    // Document data
    const documents = {
        clearance: {
            name: "Barangay Clearance",
            description: "Official document certifying that you have no derogatory record in the barangay. Required for employment, business permits, and other legal transactions.",
            requirements: [
                "Valid ID (Original & Photocopy)",
                "Proof of Residency",
                "2x2 ID Picture (Recent)",
                "Purpose Letter (If required)"
            ],
            processingTime: "1 day ",
            fee: "₱50 - ₱100",
            feeRange: { min: 50, max: 100 }
        },
        residency: {
            name: "Certificate of Residency",
            description: "Document proving your residence in the barangay. Required for school enrollment, loans, government IDs, and voter registration.",
            requirements: [
                "Valid ID (Original & Photocopy)",
                "Barangay Clearance (If new resident)",
                "2x2 ID Picture (Recent)"
            ],
            processingTime: " 1 day ",
            fee: "₱30 - ₱50",
            feeRange: { min: 30, max: 50 }
        },
        indigency: {
            name: "Indigency Certificate",
            description: "Certification that you belong to an indigent family. Required for medical assistance, scholarships, social services, and government aid programs.",
            requirements: [
                "Valid ID (Original & Photocopy)",
                "Request Letter ()",
                "Barangay Clearance"
            ],
            processingTime: " 1 day ",
            fee: "FREE",
            feeRange: { min: 0, max: 0 }
        }
    };

    // Document selection
    const docCards = document.querySelectorAll('.doc-card');
    const selectButtons = document.querySelectorAll('.btn-select-doc');
    let selectedDocument = null;

    // Initialize date picker
    setupDatePicker();

    // Document selection handlers - FIXED HERE
    docCards.forEach(card => {
        card.addEventListener('click', function() {
            const docType = this.getAttribute('data-doc');
            selectDocument(docType);
        });
    });

    selectButtons.forEach(button => {
        button.addEventListener('click', function(e) {
            e.stopPropagation();
            const docType = this.getAttribute('data-doc');
            selectDocument(docType);
            // REMOVED: goToStep(2) - Don't auto-navigate to step 2
        });
    });

    // Form step navigation
    const nextButtons = document.querySelectorAll('.next-step');
    const prevButtons = document.querySelectorAll('.prev-step');
    const progressSteps = document.querySelectorAll('.progress-step');

    nextButtons.forEach(button => {
        button.addEventListener('click', function() {
            const currentStep = this.closest('.form-step');
            const nextStepId = this.getAttribute('data-next');
            
            if (validateStep(currentStep.id)) {
                goToStep(nextStepId);
            }
        });
    });

    prevButtons.forEach(button => {
        button.addEventListener('click', function() {
            const prevStepId = this.getAttribute('data-prev');
            goToStep(prevStepId);
        });
    });

    // Change document button
    const changeDocBtn = document.querySelector('.btn-change-doc');
    if (changeDocBtn) {
        changeDocBtn.addEventListener('click', function() {
            goToStep(1);
        });
    }

    // Form submission
    const requestForm = document.getElementById('documentRequestForm');
    const confirmationContainer = document.getElementById('confirmationContainer');
    const newRequestBtn = document.getElementById('newRequestBtn');

    if (requestForm) {
        requestForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            if (!selectedDocument) {
                showNotification('Please select a document first.', 'error');
                goToStep(1);
                return;
            }

            if (validateStep('step3')) {
                submitRequest();
            }
        });
    }

    if (newRequestBtn) {
        newRequestBtn.addEventListener('click', function() {
            resetForm();
            goToStep(1);
            if (confirmationContainer) confirmationContainer.style.display = 'none';
            if (requestForm) requestForm.style.display = 'block';
        });
    }

    // Purpose selection updates specific purpose field
    const purposeSelect = document.getElementById('purpose');
    const specificPurposeTextarea = document.getElementById('specificPurpose');
    
    if (purposeSelect && specificPurposeTextarea) {
        purposeSelect.addEventListener('change', function() {
            if (this.value && !specificPurposeTextarea.value) {
                const purposes = {
                    'employment': 'For employment application at ',
                    'business': 'For business permit application for ',
                    'school': 'For school requirements at ',
                    'government': 'For government transaction at ',
                    'loan': 'For bank loan application at ',
                    'other': ''
                };
                specificPurposeTextarea.value = purposes[this.value] || '';
                specificPurposeTextarea.focus();
            }
        });
    }

    // Update summary when form changes
    setupSummaryUpdates();

    // Functions
    function selectDocument(docType) {
        selectedDocument = docType;
        const doc = documents[docType];
        
        // Update UI
        docCards.forEach(card => {
            card.classList.remove('selected');
            if (card.getAttribute('data-doc') === docType) {
                card.classList.add('selected');
            }
        });
        
        // Update form
        const currentDocName = document.getElementById('currentDocName');
        const currentDocDesc = document.getElementById('currentDocDesc');
        const requirementsList = document.getElementById('requirementsList');
        
        if (currentDocName) currentDocName.textContent = doc.name;
        if (currentDocDesc) currentDocDesc.textContent = doc.description;
        
        if (requirementsList) {
            requirementsList.innerHTML = `
                <h6>Required Documents:</h6>
                <ul>
                    ${doc.requirements.map(req => `<li><i class="fas fa-check"></i> ${req}</li>`).join('')}
                </ul>
                <p><strong>Processing Time:</strong> ${doc.processingTime}</p>
                <p><strong>Fee:</strong> ${doc.fee}</p>
            `;
        }
        
        // Update summary
        updateSummary();
        
        showNotification(`${doc.name} selected. Continue with Step 1 personal information.`, 'success');
    }

    function goToStep(stepNumber) {
        // Hide all steps
        document.querySelectorAll('.form-step').forEach(step => {
            step.classList.remove('active');
        });
        
        // Show target step
        const targetStep = document.getElementById(`step${stepNumber}`);
        if (targetStep) {
            targetStep.classList.add('active');
            
            // Update progress indicator
            if (progressSteps.length > 0) {
                progressSteps.forEach(step => {
                    const stepNum = step.getAttribute('data-step');
                    if (parseInt(stepNum) <= parseInt(stepNumber)) {
                        step.classList.add('active');
                    } else {
                        step.classList.remove('active');
                    }
                });
            }
            
            // Scroll to form
            targetStep.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
    }

    function validateStep(stepId) {
        const step = document.getElementById(stepId);
        if (!step) return true;
        
        const requiredFields = step.querySelectorAll('[required]');
        let isValid = true;
        
        requiredFields.forEach(field => {
            if (!field.value.trim()) {
                isValid = false;
                highlightInvalidField(field);
            } else {
                removeHighlight(field);
                
                // Additional validation for specific fields
                if (field.id === 'contactNumber') {
                    if (!/^09\d{9}$/.test(field.value)) {
                        isValid = false;
                        highlightInvalidField(field);
                        showNotification('Please enter a valid Philippine mobile number (09XXXXXXXXX)', 'error');
                    }
                }
                
                if (field.id === 'email' && field.value) {
                    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                    if (!emailRegex.test(field.value)) {
                        isValid = false;
                        highlightInvalidField(field);
                        showNotification('Please enter a valid email address', 'error');
                    }
                }
            }
        });
        
        // Special validation for step 2 - must have selected document
        if (stepId === 'step2' && !selectedDocument) {
            isValid = false;
            showNotification('Please select a document first', 'error');
            // Scroll to document selection
            document.querySelector('.document-selection').scrollIntoView({ 
                behavior: 'smooth', 
                block: 'center' 
            });
            // Highlight document cards
            docCards.forEach(card => {
                card.style.boxShadow = '0 0 0 3px rgba(244, 67, 54, 0.3)';
                setTimeout(() => {
                    card.style.boxShadow = '';
                }, 3000);
            });
        }
        
        if (!isValid) {
            showNotification('Please fill in all required fields correctly', 'error');
        }
        
        return isValid;
    }

    function highlightInvalidField(field) {
        field.style.borderColor = 'var(--danger-color)';
        field.style.boxShadow = '0 0 0 3px rgba(244, 67, 54, 0.1)';
        
        field.addEventListener('input', function() {
            removeHighlight(this);
        }, { once: true });
    }

    function removeHighlight(field) {
        field.style.borderColor = '';
        field.style.boxShadow = '';
    }

    function setupDatePicker() {
        const dateInput = document.getElementById('pickupDate');
        if (!dateInput) return;
        
        // Set min date to tomorrow
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        dateInput.min = tomorrow.toISOString().split('T')[0];
        
        // Set max date to 30 days from now
        const maxDate = new Date();
        maxDate.setDate(maxDate.getDate() + 30);
        dateInput.max = maxDate.toISOString().split('T')[0];
        
        // Disable weekends
        dateInput.addEventListener('change', function() {
            const selectedDate = new Date(this.value);
            const day = selectedDate.getDay();
            
            if (day === 0 || day === 6) { // Sunday or Saturday
                showNotification('Barangay office is closed on weekends. Please select a weekday.', 'warning');
                this.value = '';
            } else {
                updateSummary();
            }
        });
    }

    function setupSummaryUpdates() {
        // Update summary when form fields change
        const formFields = ['fullName', 'birthdate', 'pickupDate'];
        formFields.forEach(fieldId => {
            const field = document.getElementById(fieldId);
            if (field) {
                field.addEventListener('change', updateSummary);
            }
        });
        
        // Update fee when document changes
        if (selectedDocument) {
            updateSummary();
        }
    }

    function updateSummary() {
        if (!selectedDocument) return;
        
        const doc = documents[selectedDocument];
        const fullNameInput = document.getElementById('fullName');
        const pickupDateInput = document.getElementById('pickupDate');
        
        const fullName = fullNameInput ? fullNameInput.value || '-' : '-';
        const pickupDate = pickupDateInput ? pickupDateInput.value || '-' : '-';
        
        // Format date
        let formattedDate = '-';
        if (pickupDate !== '-') {
            const date = new Date(pickupDate);
            formattedDate = date.toLocaleDateString('en-PH', {
                weekday: 'short',
                year: 'numeric',
                month: 'short',
                day: 'numeric'
            });
        }
        
        // Update summary elements
        const summaryDoc = document.getElementById('summaryDoc');
        const summaryName = document.getElementById('summaryName');
        const summaryDate = document.getElementById('summaryDate');
        const summaryFee = document.getElementById('summaryFee');
        
        if (summaryDoc) summaryDoc.textContent = doc.name;
        if (summaryName) summaryName.textContent = fullName;
        if (summaryDate) summaryDate.textContent = formattedDate;
        if (summaryFee) summaryFee.textContent = doc.fee;
    }

   function submitRequest() {
    // Get form data
    const formData = {
        documentType: selectedDocument,
        documentName: documents[selectedDocument].name,
        fullName: document.getElementById('fullName')?.value || '',
        birthdate: document.getElementById('birthdate')?.value || '',
        contactNumber: document.getElementById('contactNumber')?.value || '',
        email: document.getElementById('email')?.value || 'Not provided',
        address: document.getElementById('address')?.value || '',
        purpose: document.getElementById('purpose')?.value || '',
        specificPurpose: document.getElementById('specificPurpose')?.value || '',
        pickupDate: document.getElementById('pickupDate')?.value || '',
        timeSlot: document.querySelector('input[name="timeSlot"]:checked')?.value || 'Not selected',
        specialInstructions: document.getElementById('specialInstructions')?.value || 'None',
        timestamp: new Date().toISOString()
    };
    
    // Generate reference number
    const refNumber = `BL-${Date.now().toString().slice(-6)}`;
    
    // FIX: Use the same date as Preferred Pick-up Date for Estimated Pick-up
    // (since Preferred Pick-up Date is when they SHOULD pick it up)
    const pickupDate = new Date(formData.pickupDate);
    
    // Format dates
    const formattedPickup = pickupDate.toLocaleDateString('en-PH', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
    
    const formattedEstDate = pickupDate.toLocaleDateString('en-PH', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
    
    // Save to localStorage (simulated database)
    saveRequestToStorage(refNumber, formData);
    
    // Update confirmation display
    const refNumberElement = document.getElementById('refNumber');
    const estPickupElement = document.getElementById('estPickup');
    
    if (refNumberElement) refNumberElement.textContent = refNumber;
    if (estPickupElement) estPickupElement.textContent = formattedEstDate;
    
    // Show confirmation
    if (requestForm) requestForm.style.display = 'none';
    if (confirmationContainer) {
        confirmationContainer.style.display = 'block';
        confirmationContainer.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    
    // Update hero stats
    updateDocumentsProcessed();
    
    // Show success notification
    showNotification('Document request submitted successfully! Reference: ' + refNumber, 'success');
}
    function saveRequestToStorage(refNumber, data) {
        // Get existing requests or initialize array
        const requests = JSON.parse(localStorage.getItem('barangaylink_requests')) || [];
        
        // Add new request
        requests.push({
            refNumber,
            ...data,
            status: 'processing',
            dateSubmitted: new Date().toISOString()
        });
        
        // Save back to localStorage
        localStorage.setItem('barangaylink_requests', JSON.stringify(requests));
        
        // Update request count
        const requestCount = requests.length;
        localStorage.setItem('barangaylink_request_count', requestCount);
    }

    function resetForm() {
        // Reset form fields
        const requestForm = document.getElementById('documentRequestForm');
        if (requestForm) requestForm.reset();
        
        // Reset document selection
        selectedDocument = null;
        docCards.forEach(card => card.classList.remove('selected'));
        
        // Reset summary
        const currentDocName = document.getElementById('currentDocName');
        const currentDocDesc = document.getElementById('currentDocDesc');
        const requirementsList = document.getElementById('requirementsList');
        
        if (currentDocName) currentDocName.textContent = 'None selected';
        if (currentDocDesc) currentDocDesc.textContent = 'Please select a document type first';
        if (requirementsList) requirementsList.innerHTML = '';
        
        // Reset date picker
        setupDatePicker();
    }
}

    // Document selection handlers
    docCards.forEach(card => {
        card.addEventListener('click', function() {
            const docType = this.getAttribute('data-doc');
            selectDocument(docType);
        });
    });

    selectButtons.forEach(button => {
        button.addEventListener('click', function(e) {
            e.stopPropagation();
            const docType = this.getAttribute('data-doc');
            selectDocument(docType);
            goToStep(2);
        });
    });

    // Form step navigation
    const nextButtons = document.querySelectorAll('.next-step');
    const prevButtons = document.querySelectorAll('.prev-step');
    const progressSteps = document.querySelectorAll('.progress-step');

    nextButtons.forEach(button => {
        button.addEventListener('click', function() {
            const currentStep = this.closest('.form-step');
            const nextStepId = this.getAttribute('data-next');
            
            if (validateStep(currentStep.id)) {
                goToStep(nextStepId);
            }
        });
    });

    prevButtons.forEach(button => {
        button.addEventListener('click', function() {
            const prevStepId = this.getAttribute('data-prev');
            goToStep(prevStepId);
        });
    });

    // Change document button
    const changeDocBtn = document.querySelector('.btn-change-doc');
    if (changeDocBtn) {
        changeDocBtn.addEventListener('click', function() {
            goToStep(1);
        });
    }

    // Form submission
    const requestForm = document.getElementById('documentRequestForm');
    const confirmationContainer = document.getElementById('confirmationContainer');
    const newRequestBtn = document.getElementById('newRequestBtn');

    if (requestForm) {
        requestForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            if (!selectedDocument) {
                showNotification('Please select a document first.', 'error');
                goToStep(1);
                return;
            }

            if (validateStep('step3')) {
                submitRequest();
            }
        });
    }

    if (newRequestBtn) {
        newRequestBtn.addEventListener('click', function() {
            resetForm();
            goToStep(1);
            if (confirmationContainer) confirmationContainer.style.display = 'none';
            if (requestForm) requestForm.style.display = 'block';
        });
    }

    // Purpose selection updates specific purpose field
    const purposeSelect = document.getElementById('purpose');
    const specificPurposeTextarea = document.getElementById('specificPurpose');
    
    if (purposeSelect && specificPurposeTextarea) {
        purposeSelect.addEventListener('change', function() {
            if (this.value && !specificPurposeTextarea.value) {
                const purposes = {
                    'employment': 'For employment application at ',
                    'business': 'For business permit application for ',
                    'school': 'For school requirements at ',
                    'government': 'For government transaction at ',
                    'loan': 'For bank loan application at ',
                    'other': ''
                };
                specificPurposeTextarea.value = purposes[this.value] || '';
                specificPurposeTextarea.focus();
            }
        });
    }

    // Update summary when form changes
    setupSummaryUpdates();

    // Functions
    function selectDocument(docType) {
        selectedDocument = docType;
        const doc = documents[docType];
        
        // Update UI
        docCards.forEach(card => {
            card.classList.remove('selected');
            if (card.getAttribute('data-doc') === docType) {
                card.classList.add('selected');
            }
        });
        
        // Update form
        const currentDocName = document.getElementById('currentDocName');
        const currentDocDesc = document.getElementById('currentDocDesc');
        const requirementsList = document.getElementById('requirementsList');
        
        if (currentDocName) currentDocName.textContent = doc.name;
        if (currentDocDesc) currentDocDesc.textContent = doc.description;
        
        if (requirementsList) {
            requirementsList.innerHTML = `
                <h6>Required Documents:</h6>
                <ul>
                    ${doc.requirements.map(req => `<li><i class="fas fa-check"></i> ${req}</li>`).join('')}
                </ul>
                <p><strong>Processing Time:</strong> ${doc.processingTime}</p>
                <p><strong>Fee:</strong> ${doc.fee}</p>
            `;
        }
        
        // Update summary
        updateSummary();
        
        showNotification(`${doc.name} selected`, 'success');
    }

    function goToStep(stepNumber) {
        // Hide all steps
        document.querySelectorAll('.form-step').forEach(step => {
            step.classList.remove('active');
        });
        
        // Show target step
        const targetStep = document.getElementById(`step${stepNumber}`);
        if (targetStep) {
            targetStep.classList.add('active');
            
            // Update progress indicator
            if (progressSteps.length > 0) {
                progressSteps.forEach(step => {
                    const stepNum = step.getAttribute('data-step');
                    if (parseInt(stepNum) <= parseInt(stepNumber)) {
                        step.classList.add('active');
                    } else {
                        step.classList.remove('active');
                    }
                });
            }
            
            // Scroll to form
            targetStep.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
    }

    function validateStep(stepId) {
        const step = document.getElementById(stepId);
        if (!step) return true;
        
        const requiredFields = step.querySelectorAll('[required]');
        let isValid = true;
        
        requiredFields.forEach(field => {
            if (!field.value.trim()) {
                isValid = false;
                highlightInvalidField(field);
            } else {
                removeHighlight(field);
                
                // Additional validation for specific fields
                if (field.id === 'contactNumber') {
                    if (!/^09\d{9}$/.test(field.value)) {
                        isValid = false;
                        highlightInvalidField(field);
                        showNotification('Please enter a valid Philippine mobile number (09XXXXXXXXX)', 'error');
                    }
                }
                
                if (field.id === 'email' && field.value) {
                    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                    if (!emailRegex.test(field.value)) {
                        isValid = false;
                        highlightInvalidField(field);
                        showNotification('Please enter a valid email address', 'error');
                    }
                }
            }
        });
        
        // Special validation for step 2
        if (stepId === 'step2' && !selectedDocument) {
            isValid = false;
            showNotification('Please select a document first', 'error');
            goToStep(1);
        }
        
        if (!isValid) {
            showNotification('Please fill in all required fields correctly', 'error');
        }
        
        return isValid;
    }

    function highlightInvalidField(field) {
        field.style.borderColor = 'var(--danger-color)';
        field.style.boxShadow = '0 0 0 3px rgba(244, 67, 54, 0.1)';
        
        field.addEventListener('input', function() {
            removeHighlight(this);
        }, { once: true });
    }

    function removeHighlight(field) {
        field.style.borderColor = '';
        field.style.boxShadow = '';
    }

    function setupDatePicker() {
        const dateInput = document.getElementById('pickupDate');
        if (!dateInput) return;
        
        // Set min date to tomorrow
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        dateInput.min = tomorrow.toISOString().split('T')[0];
        
        // Set max date to 30 days from now
        const maxDate = new Date();
        maxDate.setDate(maxDate.getDate() + 30);
        dateInput.max = maxDate.toISOString().split('T')[0];
        
        // Disable weekends
        dateInput.addEventListener('change', function() {
            const selectedDate = new Date(this.value);
            const day = selectedDate.getDay();
            
            if (day === 0 || day === 6) { // Sunday or Saturday
                showNotification('Barangay office is closed on weekends. Please select a weekday.', 'warning');
                this.value = '';
            } else {
                updateSummary();
            }
        });
    }

    function setupSummaryUpdates() {
        // Update summary when form fields change
        const formFields = ['fullName', 'birthdate', 'pickupDate'];
        formFields.forEach(fieldId => {
            const field = document.getElementById(fieldId);
            if (field) {
                field.addEventListener('change', updateSummary);
            }
        });
        
        // Update fee when document changes
        if (selectedDocument) {
            updateSummary();
        }
    }

    function updateSummary() {
        if (!selectedDocument) return;
        
        const doc = documents[selectedDocument];
        const fullNameInput = document.getElementById('fullName');
        const pickupDateInput = document.getElementById('pickupDate');
        
        const fullName = fullNameInput ? fullNameInput.value || '-' : '-';
        const pickupDate = pickupDateInput ? pickupDateInput.value || '-' : '-';
        
        // Format date
        let formattedDate = '-';
        if (pickupDate !== '-') {
            const date = new Date(pickupDate);
            formattedDate = date.toLocaleDateString('en-PH', {
                weekday: 'short',
                year: 'numeric',
                month: 'short',
                day: 'numeric'
            });
        }
        
        // Update summary elements
        const summaryDoc = document.getElementById('summaryDoc');
        const summaryName = document.getElementById('summaryName');
        const summaryDate = document.getElementById('summaryDate');
        const summaryFee = document.getElementById('summaryFee');
        
        if (summaryDoc) summaryDoc.textContent = doc.name;
        if (summaryName) summaryName.textContent = fullName;
        if (summaryDate) summaryDate.textContent = formattedDate;
        if (summaryFee) summaryFee.textContent = doc.fee;
    }

    function submitRequest() {
        // Get form data
        const formData = {
            documentType: selectedDocument,
            documentName: documents[selectedDocument].name,
            fullName: document.getElementById('fullName')?.value || '',
            birthdate: document.getElementById('birthdate')?.value || '',
            contactNumber: document.getElementById('contactNumber')?.value || '',
            email: document.getElementById('email')?.value || 'Not provided',
            address: document.getElementById('address')?.value || '',
            purpose: document.getElementById('purpose')?.value || '',
            specificPurpose: document.getElementById('specificPurpose')?.value || '',
            pickupDate: document.getElementById('pickupDate')?.value || '',
            timeSlot: document.querySelector('input[name="timeSlot"]:checked')?.value || 'Not selected',
            specialInstructions: document.getElementById('specialInstructions')?.value || 'None',
            timestamp: new Date().toISOString()
        };
        
        // Generate reference number
        const refNumber = `BL-${Date.now().toString().slice(-6)}`;
        
        // Calculate estimated pick-up date
        const processingDays = parseInt(documents[selectedDocument].processingTime.charAt(0));
        const pickupDate = new Date(formData.pickupDate);
        const estimatedDate = new Date(pickupDate);
        estimatedDate.setDate(estimatedDate.getDate() + processingDays + 1);
        
        // Format dates
        const formattedPickup = pickupDate.toLocaleDateString('en-PH', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
        
        const formattedEstDate = estimatedDate.toLocaleDateString('en-PH', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
        
        // Save to localStorage (simulated database)
        saveRequestToStorage(refNumber, formData);
        
        // Update confirmation display
        const refNumberElement = document.getElementById('refNumber');
        const estPickupElement = document.getElementById('estPickup');
        
        if (refNumberElement) refNumberElement.textContent = refNumber;
        if (estPickupElement) estPickupElement.textContent = formattedEstDate;
        
        // Show confirmation
        if (requestForm) requestForm.style.display = 'none';
        if (confirmationContainer) {
            confirmationContainer.style.display = 'block';
            confirmationContainer.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
        
        // Update hero stats
        updateDocumentsProcessed();
        
        // Show success notification
        showNotification('Document request submitted successfully! Reference: ' + refNumber, 'success');
    }

    function saveRequestToStorage(refNumber, data) {
        // Get existing requests or initialize array
        const requests = JSON.parse(localStorage.getItem('barangaylink_requests')) || [];
        
        // Add new request
        requests.push({
            refNumber,
            ...data,
            status: 'processing',
            dateSubmitted: new Date().toISOString()
        });
        
        // Save back to localStorage
        localStorage.setItem('barangaylink_requests', JSON.stringify(requests));
        
        // Update request count
        const requestCount = requests.length;
        localStorage.setItem('barangaylink_request_count', requestCount);
    }

    function resetForm() {
        // Reset form fields
        const requestForm = document.getElementById('documentRequestForm');
        if (requestForm) requestForm.reset();
        
        // Reset document selection
        selectedDocument = null;
        docCards.forEach(card => card.classList.remove('selected'));
        
        // Reset summary
        const currentDocName = document.getElementById('currentDocName');
        const currentDocDesc = document.getElementById('currentDocDesc');
        const requirementsList = document.getElementById('requirementsList');
        
        if (currentDocName) currentDocName.textContent = 'None selected';
        if (currentDocDesc) currentDocDesc.textContent = 'Please select a document type first';
        if (requirementsList) requirementsList.innerHTML = '';
        
        // Reset date picker
        setupDatePicker();
    }


// ======================
// STATUS CHECKER FUNCTIONS
// ======================

function initStatusChecker() {
    const checkStatusBtn = document.getElementById('checkStatusBtn');
    const statusRefNumber = document.getElementById('statusRefNumber');
    const statusResult = document.getElementById('statusResult');
    
    if (checkStatusBtn && statusRefNumber) {
        checkStatusBtn.addEventListener('click', function() {
            const refNumber = statusRefNumber.value.trim();
            
            if (!refNumber) {
                showNotification('Please enter a reference number', 'error');
                return;
            }
            
            // Check status
            const request = getRequestByRefNumber(refNumber);
            
            if (statusResult) {
                if (request) {
                    displayStatusResult(request);
                } else {
                    statusResult.innerHTML = `
                        <div class="status-error">
                            <i class="fas fa-exclamation-circle"></i>
                            <h4>Request Not Found</h4>
                            <p>No request found with reference number: <strong>${refNumber}</strong></p>
                            <p>Please check the number and try again.</p>
                        </div>
                    `;
                    statusResult.style.display = 'block';
                }
            }
        });
    }
    
    // Allow Enter key to trigger status check
    if (statusRefNumber) {
        statusRefNumber.addEventListener('keypress', function(e) {
            if (e.key === 'Enter' && checkStatusBtn) {
                checkStatusBtn.click();
            }
        });
    }
    
    function getRequestByRefNumber(refNumber) {
        const requests = JSON.parse(localStorage.getItem('barangaylink_requests')) || [];
        return requests.find(request => request.refNumber === refNumber);
    }
    
    function displayStatusResult(request) {
        // Format dates
        const submittedDate = new Date(request.dateSubmitted);
        const formattedSubmitted = submittedDate.toLocaleDateString('en-PH', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
        
        // Determine next status (for demo purposes)
        const statuses = ['processing', 'ready', 'picked-up'];
        const statusIndex = statuses.indexOf(request.status);
        const nextStatus = statusIndex < statuses.length - 1 ? statuses[statusIndex + 1] : null;
        
        // Status display configuration
        const statusConfig = {
            'processing': {
                icon: 'fas fa-sync-alt',
                color: 'var(--status-processing)',
                label: 'Processing',
                description: 'Your request is being processed by barangay staff.',
                progress: 33
            },
            'ready': {
                icon: 'fas fa-check-circle',
                color: 'var(--status-ready)',
                label: 'Ready for Pick-up',
                description: 'Your document is ready for pick-up at the barangay office.',
                progress: 66
            },
            'picked-up': {
                icon: 'fas fa-box-open',
                color: 'var(--success-color)',
                label: 'Picked Up',
                description: 'Document has been picked up.',
                progress: 100
            }
        };
        
        const config = statusConfig[request.status] || statusConfig.processing;
        
        const statusResult = document.getElementById('statusResult');
        if (statusResult) {
            statusResult.innerHTML = `
                <div class="status-success">
                    <div class="status-header">
                        <div class="status-icon" style="color: ${config.color};">
                            <i class="${config.icon}"></i>
                        </div>
                        <div class="status-title">
                            <h4>${config.label}</h4>
                            <p>Reference: <strong>${request.refNumber}</strong></p>
                        </div>
                    </div>
                    
                    <div class="status-progress">
                        <div class="progress-bar">
                            <div class="progress-fill" style="width: ${config.progress}%; background-color: ${config.color};"></div>
                        </div>
                        <div class="progress-labels">
                            <span>Submitted</span>
                            <span>Processing</span>
                            <span>Ready</span>
                            <span>Completed</span>
                        </div>
                    </div>
                    
                    <div class="status-details">
                        <p><i class="fas fa-file-alt"></i> <strong>Document:</strong> ${request.documentName}</p>
                        <p><i class="fas fa-user"></i> <strong>Requestor:</strong> ${request.fullName}</p>
                        <p><i class="fas fa-calendar"></i> <strong>Submitted:</strong> ${formattedSubmitted}</p>
                        <p><i class="fas fa-info-circle"></i> <strong>Status:</strong> ${config.description}</p>
                    </div>
                    
                    ${nextStatus ? `
                    <div class="status-next">
                        <h5><i class="fas fa-arrow-right"></i> Next Step:</h5>
                        <p>${getNextStepDescription(nextStatus, request)}</p>
                    </div>
                    ` : ''}
                </div>
            `;
            
            statusResult.style.display = 'block';
        }
    }
    
    function getNextStepDescription(nextStatus, request) {
        switch(nextStatus) {
            case 'ready':
                return `Your document will be ready for pick-up within 1 working days.`;
            case 'picked-up':
                return `Please bring valid ID and your reference number to the barangay office during scheduled pick-up time.`;
            default:
                return 'Processing your request...';
        }
    }
}

// ======================
// HERO ANIMATIONS
// ======================

function initHeroAnimations() {
    // Animate statistics
    animateValue('documents-processed',0, 84, 2000);   
    animateValue('active-users', 0, 85, 2000);
    
    // Initialize counters
    function animateValue(elementId, start, end, duration) {
        const element = document.getElementById(elementId);
        if (!element) return;
        
        let startTimestamp = null;
        const step = (timestamp) => {
            if (!startTimestamp) startTimestamp = timestamp;
            const progress = Math.min((timestamp - startTimestamp) / duration, 1);
            const currentValue = Math.floor(progress * (end - start) + start);
            element.textContent = currentValue.toLocaleString();
            
            if (progress < 1) {
                window.requestAnimationFrame(step);
            }
        };
        window.requestAnimationFrame(step);
    }
    
    // Update documents processed from localStorage
    function updateDocumentsProcessed() {
        const requestCount = parseInt(localStorage.getItem('barangaylink_request_count') || 0);
        const newTotal = 1847 + requestCount;
        const documentsProcessedElement = document.getElementById('documents-processed');
        if (documentsProcessedElement) {
            documentsProcessedElement.textContent = newTotal.toLocaleString();
        }
    }
}

// ======================
// FORM VALIDATION
// ======================

function initFormValidation() {
    // Add input formatting for phone numbers
    const phoneInput = document.getElementById('contactNumber');
    if (phoneInput) {
        phoneInput.addEventListener('input', function(e) {
            let value = e.target.value.replace(/\D/g, '');
            if (value.length > 11) value = value.substring(0, 11);
            if (value.length > 0 && !value.startsWith('0')) value = '0' + value;
            e.target.value = value;
        });
    }
    
    // Add date validation for birthdate
    const birthdateInput = document.getElementById('birthdate');
    if (birthdateInput) {
        // Set max date to today
        const today = new Date().toISOString().split('T')[0];
        birthdateInput.max = today;
        
        // Set min date to 120 years ago
        const minDate = new Date();
        minDate.setFullYear(minDate.getFullYear() - 120);
        birthdateInput.min = minDate.toISOString().split('T')[0];
    }
}

// ======================
// BACK TO TOP BUTTON
// ======================

function initBackToTop() {
    const backToTopBtn = document.getElementById('backToTop');
    
    if (backToTopBtn) {
        // Show/hide button based on scroll position
        window.addEventListener('scroll', function() {
            if (window.pageYOffset > 300) {
                backToTopBtn.style.display = 'flex';
            } else {
                backToTopBtn.style.display = 'none';
            }
        });
        
        // Scroll to top when clicked
        backToTopBtn.addEventListener('click', function() {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });
    }
}

// ======================
// NOTIFICATION SYSTEM
// ======================

function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.setAttribute('role', 'alert');
    notification.setAttribute('aria-live', 'assertive');
    
    const icons = {
        success: 'fas fa-check-circle',
        error: 'fas fa-exclamation-circle',
        warning: 'fas fa-exclamation-triangle',
        info: 'fas fa-info-circle'
    };
    
    notification.innerHTML = `
        <div class="notification-icon">
            <i class="${icons[type] || icons.info}"></i>
        </div>
        <div class="notification-content">
            <p>${message}</p>
        </div>
        <button class="notification-close" aria-label="Close notification">
            <i class="fas fa-times"></i>
        </button>
    `;
    
    // Add to page
    document.body.appendChild(notification);
    
    // Add styles if not already present
    if (!document.querySelector('#notification-styles')) {
        const style = document.createElement('style');
        style.id = 'notification-styles';
        style.textContent = `
            .notification {
                position: fixed;
                top: 100px;
                right: 20px;
                min-width: 300px;
                max-width: 400px;
                padding: 16px;
                border-radius: var(--radius-md);
                background-color: var(--card-bg);
                color: var(--text-color);
                box-shadow: var(--shadow-lg);
                display: flex;
                align-items: center;
                gap: 12px;
                z-index: 10000;
                animation: slideIn 0.3s ease, fadeOut 0.3s ease 4.7s forwards;
                border-left: 4px solid;
            }
            .notification-success {
                border-left-color: var(--success-color);
            }
            .notification-error {
                border-left-color: var(--danger-color);
            }
            .notification-warning {
                border-left-color: var(--warning-color);
            }
            .notification-info {
                border-left-color: var(--primary-color);
            }
            .notification-icon {
                font-size: 1.5rem;
            }
            .notification-success .notification-icon {
                color: var(--success-color);
            }
            .notification-error .notification-icon {
                color: var(--danger-color);
            }
            .notification-warning .notification-icon {
                color: var(--warning-color);
            }
            .notification-info .notification-icon {
                color: var(--primary-color);
            }
            .notification-content {
                flex: 1;
            }
            .notification-content p {
                margin: 0;
                font-size: 0.95rem;
                line-height: 1.4;
            }
            .notification-close {
                background: none;
                border: none;
                color: var(--text-muted);
                font-size: 1rem;
                cursor: pointer;
                padding: 4px;
                border-radius: 4px;
                transition: all var(--transition-fast);
            }
            .notification-close:hover {
                color: var(--text-color);
                background-color: rgba(0, 0, 0, 0.05);
            }
            @keyframes slideIn {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
            @keyframes fadeOut {
                from { opacity: 1; }
                to { opacity: 0; }
            }
        `;
        document.head.appendChild(style);
    }
    
    // Close button functionality
    const closeBtn = notification.querySelector('.notification-close');
    closeBtn.addEventListener('click', function() {
        notification.style.animation = 'fadeOut 0.3s ease forwards';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    });
    
    // Auto-remove after 5 seconds
    setTimeout(() => {
        if (notification.parentNode) {
            notification.style.animation = 'fadeOut 0.3s ease forwards';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }
    }, 5000);
}

// ======================
// ELIGIBILITY CHECKER FUNCTIONS
// ======================

function initEligibilityChecker() {
    const eligibilityForm = document.getElementById('eligibilityForm');
    const resultsContainer = document.getElementById('eligibilityResults');
    const resultsContent = document.getElementById('eligibilityResultsContent');
    const nextButtons = document.querySelectorAll('#eligibilityForm .next-step');
    const prevButtons = document.querySelectorAll('#eligibilityForm .prev-step');
    const progressSteps = document.querySelectorAll('.checker-container .progress-step');
    const restartEligibilityBtn = document.getElementById('restartEligibility');
    
    // Form step navigation
    nextButtons.forEach(button => {
        button.addEventListener('click', function() {
            const currentStep = this.closest('.form-step');
            const nextStepId = this.getAttribute('data-next');
            
            if (validateEligibilityStep(currentStep.id)) {
                goToEligibilityStep(nextStepId);
            }
        });
    });
    
    prevButtons.forEach(button => {
        button.addEventListener('click', function() {
            const prevStepId = this.getAttribute('data-prev');
            goToEligibilityStep(prevStepId);
        });
    });
    
    // Form submission
    if (eligibilityForm) {
        eligibilityForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            if (validateEligibilityStep('eligibility-step-3')) {
                calculateEligibility();
            }
        });
    }
    
    // Restart eligibility checker
    if (restartEligibilityBtn) {
        restartEligibilityBtn.addEventListener('click', function() {
            if (resultsContainer) resultsContainer.classList.remove('show');
            if (eligibilityForm) eligibilityForm.reset();
            goToEligibilityStep(1);
            if (resultsContent) {
                resultsContent.innerHTML = `
                    <div class="no-results">
                        <i class="fas fa-clipboard-list"></i>
                        <p>Complete the form to see your eligibility results.</p>
                    </div>
                `;
            }
        });
    }
    
    // Functions
    function goToEligibilityStep(stepNumber) {
        // Hide all steps
        document.querySelectorAll('#eligibilityForm .form-step').forEach(step => {
            step.classList.remove('active');
        });
        
        // Show target step
        const targetStep = document.getElementById(`eligibility-step-${stepNumber}`);
        if (targetStep) {
            targetStep.classList.add('active');
            
            // Update progress indicator
            progressSteps.forEach(step => {
                const stepNum = step.getAttribute('data-step');
                if (parseInt(stepNum) <= parseInt(stepNumber)) {
                    step.classList.add('active');
                } else {
                    step.classList.remove('active');
                }
            });
            
            // Scroll to form
            targetStep.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
    }
    
    function validateEligibilityStep(stepId) {
        const step = document.getElementById(stepId);
        if (!step) return true;
        
        const requiredFields = step.querySelectorAll('[required]');
        let isValid = true;
        
        requiredFields.forEach(field => {
            if (!field.value.trim()) {
                isValid = false;
                highlightInvalidField(field);
            } else {
                removeHighlight(field);
                
                // Additional validation for specific fields
                if (field.id === 'age') {
                    const age = parseInt(field.value);
                    if (age < 1 || age > 120) {
                        isValid = false;
                        highlightInvalidField(field);
                        showNotification('Please enter a valid age (1-120)', 'error');
                    }
                }
            }
        });
        
        // Special validation for checkboxes/radio groups
        if (stepId === 'eligibility-step-1') {
            const householdSelected = document.querySelector('input[name="household"]:checked');
            if (!householdSelected) {
                isValid = false;
                showNotification('Please select household size', 'error');
            }
        }
        
        if (!isValid) {
            showNotification('Please fill in all required fields correctly', 'error');
        }
        
        return isValid;
    }
    
    function calculateEligibility() {
        // Get form values
        const age = parseInt(document.getElementById('age')?.value) || 0;
        const residency = document.getElementById('residency')?.value || '';
        const household = document.querySelector('input[name="household"]:checked')?.value || '';
        const income = document.getElementById('income')?.value || '';
        const circumstances = Array.from(document.querySelectorAll('input[name="circumstances"]:checked')).map(cb => cb.value);
        const needs = Array.from(document.querySelectorAll('input[name="needs"]:checked')).map(cb => cb.value);
        const urgency = document.getElementById('urgency')?.value || '';
        
        // Calculate eligibility score and programs
        const { score, programs } = calculateEligibilityScore(
            age, residency, household, income, circumstances, needs, urgency
        );
        
        // Display results
        displayEligibilityResults(score, programs);
        
        // Show results container
        if (resultsContainer) {
            resultsContainer.classList.add('show');
            resultsContainer.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
    }
    
    function calculateEligibilityScore(age, residency, household, income, circumstances, needs, urgency) {
        let score = 0;
        let programs = [];
        
        // Age-based programs
        if (age >= 60) {
            score += 25;
            programs.push({
                name: "Senior Citizen Welfare Program",
                description: "Monthly pension, discounts on medicines, and free medical check-ups.",
                eligibility: "high",
                requirements: "Senior Citizen ID, proof of age, barangay clearance."
            });
        } else if (age >= 18 && age <= 30) {
            score += 5;
            programs.push({
                name: "Youth Employment Program",
                description: "Job training and placement assistance for young adults.",
                eligibility: "medium",
                requirements: "Birth certificate, school credentials, barangay clearance."
            });
        }
        
        // Residency score
        if (residency === "permanent") {
            score += 15;
        } else if (residency === "temporary") {
            score += 10;
        } else {
            score += 5;
        }
        
        // Household size score
        if (household === "7+") {
            score += 20;
        } else if (household === "4-6") {
            score += 15;
        } else {
            score += 5;
        }
        
        // Income-based programs
        if (income === "low") {
            score += 30;
            programs.push({
                name: "Pantawid Pamilyang Pilipino Program (4Ps)",
                description: "Conditional cash transfer for health and education of children.",
                eligibility: "high",
                requirements: "Proof of income, birth certificates of children, school enrollment records."
            });
            
            programs.push({
                name: "Food Assistance Program",
                description: "Monthly food packs for low-income families.",
                eligibility: "high",
                requirements: "Proof of income, barangay certification of indigency."
            });
        } else if (income === "medium") {
            score += 15;
        }
        
        // Circumstance-based programs
        if (circumstances.includes("pwd")) {
            score += 25;
            programs.push({
                name: "PWD Benefits Program",
                description: "Discounts on medicines, groceries, and transportation. Educational assistance.",
                eligibility: "high",
                requirements: "PWD ID, medical certificate, barangay clearance."
            });
        }
        
        if (circumstances.includes("solo")) {
            score += 20;
            programs.push({
                name: "Solo Parent Welfare Program",
                description: "Financial assistance, livelihood training, and childcare support.",
                eligibility: "high",
                requirements: "Solo parent ID, birth certificates of children, barangay certification."
            });
        }
        
        if (circumstances.includes("unemployed")) {
            score += 15;
            programs.push({
                name: "Skills Training & Livelihood Program",
                description: "Free vocational training and seed capital for small businesses.",
                eligibility: "medium",
                requirements: "Proof of unemployment, barangay clearance."
            });
        }
        
        if (circumstances.includes("health")) {
            score += 20;
            programs.push({
                name: "Medical Assistance Program",
                description: "Financial aid for hospital bills and medicines.",
                eligibility: "medium",
                requirements: "Medical certificate, hospital bills, proof of income."
            });
        }
        
        // Needs-based programs
        if (needs.includes("education")) {
            score += 10;
            programs.push({
                name: "Educational Assistance Program",
                description: "Scholarships and school supplies for elementary to college students.",
                eligibility: "medium",
                requirements: "Report cards, proof of enrollment, barangay certification."
            });
        }
        
        if (needs.includes("housing")) {
            score += 15;
            programs.push({
                name: "Community Housing Assistance",
                description: "Help with home repairs and emergency shelter.",
                eligibility: "medium",
                requirements: "Proof of residency, photos of housing condition, barangay certification."
            });
        }
        
        // Urgency adds bonus points
        if (urgency === "immediate") {
            score += 10;
        }
        
        return { score, programs };
    }
    
    function displayEligibilityResults(score, programs) {
        if (!resultsContent) return;
        
        let resultsHTML = '';
        
        if (programs.length === 0) {
            resultsHTML = `
                <div class="program-card">
                    <h4><i class="fas fa-info-circle"></i> No Programs Identified</h4>
                    <p>Based on the information provided, we couldn't identify specific programs you may qualify for at this time.</p>
                    <p>Please visit the Barangay Hall to discuss other potential assistance options.</p>
                </div>
            `;
        } else {
            programs.forEach(program => {
                const eligibilityClass = program.eligibility === "high" ? "high-match" : "medium-match";
                const eligibilityIcon = program.eligibility === "high" ? "fa-check-circle" : "fa-question-circle";
                
                resultsHTML += `
                    <div class="program-card ${eligibilityClass}">
                        <h4><i class="fas ${eligibilityIcon}"></i> ${program.name}</h4>
                        <p><strong>Description:</strong> ${program.description}</p>
                        <p><strong>Eligibility:</strong> <span class="highlight">${program.eligibility === "high" ? "High match" : "Partial match"}</span></p>
                        <p><strong>Requirements:</strong> ${program.requirements}</p>
                    </div>
                `;
            });
        }
        
        // Add score summary
        const scorePercentage = Math.min(score, 100);
        resultsHTML += `
            <div class="score-summary">
                <h4><i class="fas fa-chart-line"></i> Eligibility Score: ${scorePercentage}%</h4>
                <div class="score-bar">
                    <div class="score-fill" style="width: ${scorePercentage}%"></div>
                </div>
                <p>This score indicates how well your profile matches available assistance programs.</p>
            </div>
        `;
        
        resultsContent.innerHTML = resultsHTML;
    }
}

// ======================
// SKILLS EXCHANGE FUNCTIONS
// ======================

function initSkillsExchange() {
    const helpPostForm = document.getElementById('helpPostForm');
    const filterButtons = document.querySelectorAll('.filter-btn');
    const boardContent = document.getElementById('helpBoard');
    let communityPosts = JSON.parse(localStorage.getItem('barangaylink_posts')) || [];
    
    // Load initial posts
    updateBoardStats();
    displayPosts('all');
    
    // Handle form submission
    if (helpPostForm) {
        helpPostForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            // Get form values
            const posterName = document.getElementById('posterName')?.value.trim() || '';
            const postType = document.getElementById('postType')?.value || '';
            const skillCategory = document.getElementById('skillCategory')?.value || '';
            const postTitle = document.getElementById('postTitle')?.value.trim() || '';
            const postDetails = document.getElementById('postDetails')?.value.trim() || '';
            const contactMethod = document.getElementById('contactMethod')?.value.trim() || '';
            
            // Validate
            if (!posterName || !postType || !skillCategory || !postTitle || !postDetails || !contactMethod) {
                showNotification('Please fill in all fields', 'error');
                return;
            }
            
            // Create new post object
            const newPost = {
                id: Date.now(),
                posterName: posterName,
                type: postType,
                category: skillCategory,
                title: postTitle,
                details: postDetails,
                contact: contactMethod,
                timestamp: new Date().toLocaleString('en-PH', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                })
            };
            
            // Add to posts array
            communityPosts.unshift(newPost);
            
            // Save to localStorage
            localStorage.setItem('barangaylink_posts', JSON.stringify(communityPosts));
            
            // Update display
            displayPosts('all');
            updateBoardStats();
            
            // Reset form
            helpPostForm.reset();
            
            // Show success message
            showNotification('Your post has been added to the community board!', 'success');
        });
    }
    
    // Handle filter buttons
    filterButtons.forEach(button => {
        button.addEventListener('click', function() {
            const filter = this.getAttribute('data-filter');
            
            // Update active button
            filterButtons.forEach(btn => btn.classList.remove('active'));
            this.classList.add('active');
            
            // Display filtered posts
            displayPosts(filter);
        });
    });
    
    // Functions
    function displayPosts(filter = 'all') {
        if (!boardContent) return;
        
        // Filter posts
        let filteredPosts = communityPosts;
        if (filter !== 'all') {
            filteredPosts = communityPosts.filter(post => post.type === filter);
        }
        
        // If no posts
        if (filteredPosts.length === 0) {
            boardContent.innerHTML = `
                <div class="no-posts">
                    <i class="fas fa-comments"></i>
                    <h4>No posts found</h4>
                    <p>There are no ${filter !== 'all' ? filter + ' ' : ''}posts yet.</p>
                </div>
            `;
            return;
        }
        
        // Generate posts HTML
        let postsHTML = '';
        filteredPosts.forEach(post => {
            const typeLabel = post.type === 'offer' ? 'OFFER' : 'REQUEST';
            const typeClass = post.type === 'offer' ? 'offer' : 'request';
            
            postsHTML += `
                <div class="post-card ${typeClass}">
                    <div class="post-header">
                        <span class="post-tag ${typeClass}">${typeLabel}</span>
                        <h4>${post.title}</h4>
                    </div>
                    <p class="post-details">${post.details}</p>
                    <div class="post-footer">
                        <span><i class="fas fa-user"></i> ${post.posterName}</span>
                        <span><i class="fas fa-tag"></i> ${post.category}</span>
                        <span><i class="fas fa-clock"></i> ${post.timestamp}</span>
                    </div>
                    <div class="post-contact">
                        <small><i class="fas fa-address-book"></i> Contact: ${post.contact}</small>
                    </div>
                </div>
            `;
        });
        
        boardContent.innerHTML = postsHTML;
    }
    
    function updateBoardStats() {
        const offersCount = communityPosts.filter(post => post.type === 'offer').length;
        const requestsCount = communityPosts.filter(post => post.type === 'request').length;
        const totalPosts = communityPosts.length;
        
        const offersCountElement = document.getElementById('offersCount');
        const requestsCountElement = document.getElementById('requestsCount');
        const totalPostsElement = document.getElementById('totalPosts');
        
        if (offersCountElement) offersCountElement.textContent = offersCount;
        if (requestsCountElement) requestsCountElement.textContent = requestsCount;
        if (totalPostsElement) totalPostsElement.textContent = totalPosts;
    }
    
    // Add some sample posts if empty
    if (communityPosts.length === 0) {
        const samplePosts = [
            {
                id: 1,
                posterName: "Maria Santos",
                type: "offer",
                category: "Shopping",
                title: "Can do grocery runs for seniors",
                details: "I'm available on weekdays to help seniors with their grocery shopping. I have my own car and can deliver to your doorstep.",
                contact: "BarangayLink message or call 0917-123-4567",
                timestamp: new Date().toLocaleString('en-PH', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                })
            },
            {
                id: 2,
                posterName: "Juan Dela Cruz",
                type: "request",
                category: "Repairs",
                title: "Need help fixing leaky faucet",
                details: "Kitchen faucet has been leaking for days. Don't have tools or skills to fix it myself. Willing to pay for parts.",
                contact: "Text 0922-987-6543",
                timestamp: new Date(Date.now() - 86400000).toLocaleString('en-PH', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                })
            }
        ];
        
        communityPosts = samplePosts;
        localStorage.setItem('barangaylink_posts', JSON.stringify(communityPosts));
        updateBoardStats();
        displayPosts('all');
    }
}

// ======================
// CONTACT FORM FUNCTIONS
// ======================

function initContactForm() {
    const contactForm = document.getElementById('contactForm');
    const formMessage = document.getElementById('contactFormMessage');
    
    if (contactForm) {
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            // Get form values
            const name = document.getElementById('contactName')?.value.trim() || '';
            const email = document.getElementById('contactEmail')?.value.trim() || '';
            const subject = document.getElementById('contactSubject')?.value.trim() || '';
            const message = document.getElementById('contactMessage')?.value.trim() || '';
            
            // Simple validation
            if (!name || !email || !subject || !message) {
                showFormMessage('Please fill in all fields.', 'error');
                return;
            }
            
            // Email validation
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(email)) {
                showFormMessage('Please enter a valid email address.', 'error');
                return;
            }
            
            // Simulate form submission
            showFormMessage('Sending your message...', 'info');
            
            setTimeout(() => {
                // Save to localStorage for demo purposes
                const contactSubmissions = JSON.parse(localStorage.getItem('barangaylink_contacts')) || [];
                contactSubmissions.push({
                    name,
                    email,
                    subject,
                    message,
                    timestamp: new Date().toISOString()
                });
                localStorage.setItem('barangaylink_contacts', JSON.stringify(contactSubmissions));
                
                // Show success message
                showFormMessage('Thank you! Your message has been sent successfully. We will respond within 24 hours.', 'success');
                
                // Reset form
                contactForm.reset();
            }, 1500);
        });
    }
    
    function showFormMessage(text, type) {
        if (!formMessage) return;
        
        formMessage.textContent = text;
        formMessage.className = '';
        formMessage.classList.add(type);
        formMessage.style.display = 'block';
        
        // Scroll to message
        formMessage.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        
        // Auto-hide success messages after 5 seconds
        if (type === 'success') {
            setTimeout(() => {
                formMessage.style.display = 'none';
            }, 5000);
        }
    }
}

// Helper functions for field highlighting
function highlightInvalidField(field) {
    if (!field) return;
    
    field.style.borderColor = 'var(--danger-color)';
    field.style.boxShadow = '0 0 0 3px rgba(244, 67, 54, 0.1)';
    
    field.addEventListener('input', function() {
        removeHighlight(this);
    }, { once: true });
}

function removeHighlight(field) {
    if (!field) return;
    
    field.style.borderColor = '';
    field.style.boxShadow = '';
}

