// Upload functionality
const uploadArea = document.getElementById('uploadArea');
const fileInput = document.getElementById('fileInput');
const uploadMessage = document.getElementById('uploadMessage');
const uploadedFilesSection = document.getElementById('uploadedFilesSection');
const uploadedFilesContainer = document.getElementById('uploadedFiles');

let uploadedFiles = JSON.parse(localStorage.getItem('uploadedFiles')) || [];

// Load previously uploaded files on page load
window.addEventListener('DOMContentLoaded', () => {
  displayUploadedFiles();
});

// Click to upload
uploadArea.addEventListener('click', () => {
  fileInput.click();
});

// File selection
fileInput.addEventListener('change', handleFiles);

// Drag and drop
uploadArea.addEventListener('dragover', (e) => {
  e.preventDefault();
  uploadArea.classList.add('dragover');
});

uploadArea.addEventListener('dragleave', () => {
  uploadArea.classList.remove('dragover');
});

uploadArea.addEventListener('drop', (e) => {
  e.preventDefault();
  uploadArea.classList.remove('dragover');
  handleFiles(e);
});

function handleFiles(e) {
  const files = e.target.files || e.dataTransfer.files;
  
  if (files.length === 0) return;

  uploadMessage.textContent = '';
  uploadMessage.className = 'upload-message';

  let successCount = 0;
  let errorCount = 0;

  for (let file of files) {
    // Check file type
    const allowedTypes = ['application/pdf', 'image/png', 'image/jpeg', 'image/jpg'];
    if (!allowedTypes.includes(file.type)) {
      errorCount++;
      continue;
    }

    // Check file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      errorCount++;
      continue;
    }

    // Read file as base64
    const reader = new FileReader();
    reader.onload = (event) => {
      const fileData = {
        name: file.name,
        size: (file.size / (1024 * 1024)).toFixed(2),
        type: file.type,
        data: event.target.result,
        uploadDate: new Date().toLocaleDateString('ko-KR')
      };

      // Check if file already exists
      const exists = uploadedFiles.some(f => f.name === file.name);
      if (!exists) {
        uploadedFiles.push(fileData);
        successCount++;
      }

      // Save to localStorage
      localStorage.setItem('uploadedFiles', JSON.stringify(uploadedFiles));
      displayUploadedFiles();

      // Update message
      if (successCount > 0) {
        uploadMessage.textContent = `✓ ${successCount}개 파일이 성공적으로 업로드되었습니다!`;
        uploadMessage.classList.add('success');
      }
      if (errorCount > 0) {
        uploadMessage.textContent += ` (${errorCount}개 파일은 크기 또는 형식 오류)`;
        uploadMessage.classList.add('error');
      }
    };
    reader.readAsDataURL(file);
  }

  // Reset input
  fileInput.value = '';
}

function displayUploadedFiles() {
  if (uploadedFiles.length === 0) {
    uploadedFilesSection.style.display = 'none';
    return;
  }

  uploadedFilesSection.style.display = 'block';
  uploadedFilesContainer.innerHTML = '';

  uploadedFiles.forEach((file, index) => {
    const fileItem = document.createElement('div');
    fileItem.className = 'file-item';

    // Determine icon
    const icon = file.type === 'application/pdf' ? 'fa-file-pdf' : 'fa-image';

    fileItem.innerHTML = `
      <i class="fas ${icon}"></i>
      <div class="file-item-name">${file.name}</div>
      <div class="file-item-size">${file.size} MB</div>
      <button class="file-delete-btn" onclick="deleteFile(${index})">삭제</button>
    `;

    // Add click to download
    fileItem.style.cursor = 'pointer';
    fileItem.addEventListener('click', (e) => {
      if (e.target.textContent !== '삭제') {
        downloadFile(file);
      }
    });

    uploadedFilesContainer.appendChild(fileItem);
  });
}

function downloadFile(file) {
  const link = document.createElement('a');
  link.href = file.data;
  link.download = file.name;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

function deleteFile(index) {
  uploadedFiles.splice(index, 1);
  localStorage.setItem('uploadedFiles', JSON.stringify(uploadedFiles));
  displayUploadedFiles();
  
  uploadMessage.textContent = '파일이 삭제되었습니다.';
  uploadMessage.className = 'upload-message success';
  setTimeout(() => {
    uploadMessage.textContent = '';
    uploadMessage.className = 'upload-message';
  }, 3000);
}

// Contact form
const contactForm = document.getElementById('contactForm');
if (contactForm) {
  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();

    // Get form values
    const name = contactForm.querySelector('input[type="text"]').value;
    const email = contactForm.querySelector('input[type="email"]').value;
    const message = contactForm.querySelector('textarea').value;

    // Create mailto link
    const subject = encodeURIComponent(`New Portfolio Contact - ${name}`);
    const body = encodeURIComponent(`이름: ${name}\n이메일: ${email}\n\n메시지:\n${message}`);
    const mailtoLink = `mailto:wookuki1004@gmail.com?subject=${subject}&body=${body}`;

    // Open default email client
    window.location.href = mailtoLink;

    // Show success message
    alert('이메일 클라이언트가 열립니다. 메시지를 검토하고 전송해주세요.');

    // Reset form
    contactForm.reset();
  });
}

// Mobile menu toggle
const mobileToggle = document.querySelector('.mobile-toggle');
const navbarMenu = document.querySelector('.navbar-menu');

mobileToggle.addEventListener('click', () => {
  navbarMenu.style.display = navbarMenu.style.display === 'flex' ? 'none' : 'flex';
});

// Close mobile menu when clicking on a link
document.querySelectorAll('.navbar-menu a').forEach(link => {
  link.addEventListener('click', () => {
    navbarMenu.style.display = 'none';
  });
});

// Smooth scroll for navigation
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const href = this.getAttribute('href');
    if (href !== '#') {
      e.preventDefault();
      const element = document.querySelector(href);
      if (element) {
        element.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        });
      }
    }
  });
});

// Intersection Observer for fade-in animation
const observerOptions = {
  threshold: 0.1,
  rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.style.opacity = '1';
      entry.target.style.transform = 'translateY(0)';
    }
  });
}, observerOptions);

document.querySelectorAll('.skill-card, .project-card, .stat').forEach(el => {
  el.style.opacity = '0';
  el.style.transform = 'translateY(20px)';
  el.style.transition = 'all 0.6s ease';
  observer.observe(el);
});