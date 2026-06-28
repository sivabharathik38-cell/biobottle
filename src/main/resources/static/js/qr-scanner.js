/* ==========================================================================
   BIO BOTTLE - QR SCANNER & PROOF SUBMISSION JS (Real-Time & Simulator)
   ========================================================================== */

// 1. Scanner State & Modals
const scannerModal = document.getElementById('qr-scanner-modal');
const openScannerButtons = document.querySelectorAll('.btn-scan, .btn-scan-trigger');
const closeModalButton = document.querySelector('.close-modal-btn');
const simulateScanBtn = document.getElementById('simulate-scan-btn');

let html5QrcodeScanner = null;
let currentScannerMode = 'realtime'; // 'realtime' or 'mock'

function openScannerModal() {
    if (!state.user) {
        navigateTo('login-register');
        showToast("Please login to scan bottle QR codes.", "warning");
        return;
    }
    scannerModal.classList.add('active');
    
    // Clear manual inputs
    document.getElementById('custom-qr-input').value = '';
    
    // Start scanner mode
    switchScannerMode('realtime');
}

function closeScannerModal() {
    scannerModal.classList.remove('active');
    stopRealtimeScanner();
}

openScannerButtons.forEach(btn => {
    btn.addEventListener('click', openScannerModal);
});

closeModalButton?.addEventListener('click', closeScannerModal);

// Close on outside click
scannerModal?.addEventListener('click', (e) => {
    if (e.target === scannerModal) closeScannerModal();
});

// 2. Tab Switcher (Camera Scan vs. Mock Simulator)
function switchScannerMode(mode) {
    currentScannerMode = mode;
    
    const realtimeBox = document.getElementById('realtime-scanner-box');
    const mockBox = document.getElementById('mock-scanner-box');
    const tabRealtime = document.getElementById('tab-realtime-scan');
    const tabMock = document.getElementById('tab-mock-scan');
    
    if (mode === 'realtime') {
        realtimeBox.style.display = 'block';
        mockBox.style.display = 'none';
        tabRealtime.classList.add('active');
        tabMock.classList.remove('active');
        
        startRealtimeScanner();
    } else {
        realtimeBox.style.display = 'none';
        mockBox.style.display = 'block';
        tabRealtime.classList.remove('active');
        tabMock.classList.add('active');
        
        stopRealtimeScanner();
    }
}

// Make globally accessible
window.switchScannerMode = switchScannerMode;

// 3. Html5Qrcode Real-time Camera Logic
function extractQrCodeId(scannedText) {
    if (!scannedText) return '';
    
    try {
        // If the QR code contains a website URL
        if (scannedText.startsWith('http://') || scannedText.startsWith('https://')) {
            const url = new URL(scannedText);
            // 1. Try query params (e.g. ?qr=BOTTLE-001 or ?id=BOTTLE-001)
            const qrParam = url.searchParams.get('qr') || url.searchParams.get('id') || url.searchParams.get('code');
            if (qrParam) {
                return qrParam.trim();
            }
            // 2. Try last path segment (e.g. biobottle.com/BOTTLE-001)
            const pathSegments = url.pathname.split('/').filter(Boolean);
            if (pathSegments.length > 0) {
                return pathSegments[pathSegments.length - 1].trim();
            }
        }
    } catch (e) {
        console.warn("URL parsing failed, falling back to raw matching: ", e);
    }
    
    return scannedText.trim();
}

function startRealtimeScanner() {
    // Clear any existing scanner session first
    if (html5QrcodeScanner) {
        html5QrcodeScanner.clear().then(() => {
            html5QrcodeScanner = null;
            initHtml5Qrcode();
        }).catch(err => {
            console.warn(err);
            html5QrcodeScanner = null;
            initHtml5Qrcode();
        });
        return;
    }
    initHtml5Qrcode();
}

function initHtml5Qrcode() {
    const interactiveReader = document.getElementById('interactive-qr-reader');
    if (!interactiveReader) return;

    // Reset container HTML
    interactiveReader.innerHTML = "";

    // Check if camera API is available (only available on localhost or HTTPS)
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        interactiveReader.innerHTML = `
            <div style="padding: 20px; text-align: center; color: #ff6b6b; background: rgba(255, 107, 107, 0.1); border-radius: 12px; border: 1px solid rgba(255, 107, 107, 0.2);">
                <p style="margin-bottom: 12px; font-weight: bold;">Camera Access Restricted</p>
                <p style="font-size: 13px; line-height: 1.5; margin-bottom: 16px;">
                    Mobile browsers require a secure HTTPS connection to access the camera.
                </p>
                <button class="btn btn-secondary" onclick="switchScannerMode('mock')" style="margin: 0 auto; display: block;">
                    Use Mock Simulator
                </button>
            </div>
        `;
        return;
    }

    // Create standard Html5QrcodeScanner as requested
    html5QrcodeScanner = new Html5QrcodeScanner(
        "interactive-qr-reader",
        {
            fps: 10,
            qrbox: { width: 230, height: 230 }
        },
        /* verbose= */ false
    );

    html5QrcodeScanner.render(onQrScanSuccess, onQrScanFailure);
}

function stopRealtimeScanner() {
    if (html5QrcodeScanner) {
        html5QrcodeScanner.clear().then(() => {
            html5QrcodeScanner = null;
        }).catch(err => {
            console.error("Failed to stop/clear camera: ", err);
            html5QrcodeScanner = null;
        });
    }
}

async function onQrScanSuccess(decodedText, decodedResult) {
    console.log(`Scanned decoded value: ${decodedText}`);
    stopRealtimeScanner();
    closeScannerModal();
    
    // Extract raw ID from URL if applicable
    const parsedQrCode = extractQrCodeId(decodedText);
    console.log(`Parsed QR Code ID: ${parsedQrCode}`);
    
    try {
        const scanResult = await API.post('/scan', { qrCode: parsedQrCode });
        showToast(`Successfully scanned bottle QR: ${parsedQrCode}`, "success");
        showPlantInfoPage(scanResult.bottle);
    } catch (err) {
        // Detailed feedback showing scanned content to help debug
        showToast(`Scanned Code: "${decodedText}" - Not registered as a Bio Bottle.`, "error");
    }
}

function onQrScanFailure(error) {
    // Silent failure logging per video frame scans
}

// 4. Simulate QR Scan Button Handler (Mock Scanner)
simulateScanBtn?.addEventListener('click', async () => {
    let qrCode = document.getElementById('custom-qr-input').value.trim();
    
    if (qrCode === '') {
        qrCode = document.getElementById('simulation-qr-select').value;
    }

    if (qrCode === 'INVALID') {
        showToast("Scanned invalid QR code. Bottle not found.", "error");
        return;
    }

    try {
        const scanResult = await API.post('/scan', { qrCode });
        showToast("QR code successfully scanned!", "success");
        closeScannerModal();
        
        // Show Plant Details
        showPlantInfoPage(scanResult.bottle);
    } catch (err) {
        showToast(err.message || "Failed to scan QR Code", "error");
    }
});

function showPlantInfoPage(bottle) {
    state.currentScannedBottle = bottle;
    const plantName = bottle.plantName.toLowerCase();

    // Populate plant specifics in UI text
    document.getElementById('plant-name-heading').textContent = bottle.plantName;
    document.getElementById('plant-type-badge').textContent = bottle.plantType;
    document.getElementById('plant-description-text').textContent = bottle.description;

    // Update <model-viewer> 3D model path dynamically
    const modelViewer = document.getElementById('plant-3d-model');
    if (modelViewer) {
        let modelUrl = "https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Assets/main/Models/DiffuseTransmissionPlant/glTF-Binary/DiffuseTransmissionPlant.glb";
        if (plantName.includes('neem') || plantName.includes('butter') || plantName.includes('bean')) {
            // Original green tree plant representation
            modelUrl = "https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Assets/main/Models/DiffuseTransmissionPlant/glTF-Binary/DiffuseTransmissionPlant.glb";
        } else if (plantName.includes('lavender')) {
            // Sunflower GLB as the floral representation
            modelUrl = "https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/master/2.0/SunFlower/glTF-Binary/SunFlower.glb";
        } else if (plantName.includes('aloe') || plantName.includes('tulsi') || plantName.includes('basil')) {
            // Avocado GLB model for herbal green plants representation
            modelUrl = "https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/master/2.0/Avocado/glTF-Binary/Avocado.glb";
        }
        
        modelViewer.setAttribute('src', modelUrl);
    }

    // Smart plant meta-data mapping based on species name
    let growthTime = '4 - 6 Months';
    let waterNeed = 'Moderate';
    let sunlight = 'Full Sunlight';
    let season = 'All Season';
    
    if (plantName.includes('neem') || plantName.includes('butter') || plantName.includes('bean')) {
        growthTime = '2 - 3 Months';
        waterNeed = 'Moderate';
        sunlight = 'Full Sunlight';
        season = 'Spring / Summer';
    } else if (plantName.includes('tulsi') || plantName.includes('basil')) {
        growthTime = '2 - 3 Months';
        waterNeed = 'Daily watering';
        sunlight = 'Partial Sunlight';
        season = 'All Season';
    } else if (plantName.includes('aloe') || plantName.includes('vera')) {
        growthTime = '3 - 4 Months';
        waterNeed = 'Low';
        sunlight = 'Indirect Sunlight';
        season = 'All Season';
    } else if (plantName.includes('lavender')) {
        growthTime = '5 - 6 Months';
        waterNeed = 'Low';
        sunlight = 'Full Sunlight';
        season = 'Spring / Summer';
    }

    document.getElementById('plant-growth-time').textContent = growthTime;
    document.getElementById('plant-water-need').textContent = waterNeed;
    document.getElementById('plant-sunlight').textContent = sunlight;
    document.getElementById('plant-season').textContent = season;

    // Setup action listener on "I Planted my Bottle" button
    const plantedBtn = document.getElementById('planted-btn');
    if (plantedBtn) {
        plantedBtn.onclick = () => {
            openUploadProofPage(bottle);
        };
    }

    // Setup action listener on WebAR button
    const arLinkBtn = document.getElementById('ar-link-btn');
    if (arLinkBtn) {
        if (bottle.qrCode === 'Project_0_5cj0rr7bvh') {
            arLinkBtn.style.display = 'inline-flex';
            arLinkBtn.onclick = () => {
                const modelViewer = document.getElementById('plant-3d-model');
                // Programmatically trigger native WebAR model projection if supported, fallback to external link
                if (modelViewer && modelViewer.canActivateAR) {
                    modelViewer.activateAR();
                } else {
                    window.open('https://mywebar.com/p/Project_0_5cj0rr7bvh', '_blank');
                }
            };
        } else {
            arLinkBtn.style.display = 'none';
            arLinkBtn.onclick = null;
        }
    }

    // Switch view
    navigateTo('plant-info');
}

// 6. Plant Upload Photo Proof Page (Page 4)
function openUploadProofPage(bottle) {
    document.getElementById('upload-bottle-id').value = bottle.id;
    
    // Reset file form and preview state
    const form = document.getElementById('proof-upload-form');
    form.reset();
    resetFilePreview();

    navigateTo('upload-proof');
}

// 7. File Drag & Drop Zone logic
const dropZone = document.getElementById('drop-zone');
const fileInput = document.getElementById('proof-file-input');
const previewContainer = document.getElementById('preview-container');
const imagePreview = document.getElementById('image-preview');
const removePreviewBtn = document.getElementById('remove-preview-btn');

dropZone?.addEventListener('click', (e) => {
    if (e.target !== removePreviewBtn && !removePreviewBtn.contains(e.target)) {
        fileInput.click();
    }
});

fileInput?.addEventListener('change', () => {
    handleSelectedFile(fileInput.files[0]);
});

dropZone?.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropZone.style.borderColor = 'var(--secondary)';
});

dropZone?.addEventListener('dragleave', () => {
    dropZone.style.borderColor = 'var(--primary)';
});

dropZone?.addEventListener('drop', (e) => {
    e.preventDefault();
    dropZone.style.borderColor = 'var(--primary)';
    if (e.dataTransfer.files.length > 0) {
        fileInput.files = e.dataTransfer.files;
        handleSelectedFile(e.dataTransfer.files[0]);
    }
});

function handleSelectedFile(file) {
    if (!file) return;

    if (!file.type.startsWith('image/')) {
        showToast("Please upload an image file (JPG, PNG)", "warning");
        return;
    }

    if (file.size > 5 * 1024 * 1024) {
        showToast("Image size must be smaller than 5MB", "warning");
        return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
        imagePreview.src = e.target.result;
        previewContainer.style.display = 'flex';
    };
    reader.readAsDataURL(file);
}

removePreviewBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    resetFilePreview();
});

function resetFilePreview() {
    fileInput.value = '';
    imagePreview.src = '#';
    previewContainer.style.display = 'none';
}

// 8. Submit Proof Request handler
async function handleUploadProof(e) {
    e.preventDefault();

    const bottleId = document.getElementById('upload-bottle-id').value;
    const notes = document.getElementById('upload-notes').value;
    const file = fileInput.files[0];

    if (!file) {
        showToast("Please select a photo of your planted bottle", "warning");
        return;
    }

    const formData = new FormData();
    formData.append('bottleId', bottleId);
    formData.append('notes', notes);
    formData.append('file', file);

    try {
        await API.post('/upload', formData);
        showToast("Proof uploaded successfully! Pending verification.", "success");
        
        // Reset and redirect to Planter Dashboard
        resetFilePreview();
        navigateTo('user-dashboard');
    } catch (err) {
        showToast(err.message || "Failed to upload planting proof", "error");
    }
}
