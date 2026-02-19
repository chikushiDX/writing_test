document.addEventListener('DOMContentLoaded', () => {
    const essayInput = document.getElementById('essay-input');
    const wordCountDisplay = document.getElementById('word-count');
    const timerDisplay = document.getElementById('timer');
    const submitBtn = document.getElementById('submit-btn');
    const confirmModal = document.getElementById('confirm-modal');
    const previewText = document.getElementById('preview-text');
    const cancelBtn = document.getElementById('cancel-btn');
    const finalSubmitBtn = document.getElementById('final-submit-btn');
    const successScreen = document.getElementById('success-screen');
    const finalWordCountDisplay = document.getElementById('final-word-count');

    let timeLeft = 30 * 60; // 30 minutes in seconds

    // Word Count Logic
    function updateWordCount() {
        const text = essayInput.value.trim();
        const words = text ? text.split(/\s+/).length : 0;
        wordCountDisplay.textContent = words;
        return words;
    }

    essayInput.addEventListener('input', updateWordCount);

    // Timer Logic
    const timerInterval = setInterval(() => {
        const minutes = Math.floor(timeLeft / 60);
        const seconds = timeLeft % 60;

        timerDisplay.textContent = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

        if (timeLeft <= 0) {
            clearInterval(timerInterval);
            timerDisplay.classList.add('timeout');
            autoSubmit();
        } else {
            timeLeft--;
        }
    }, 1000);

    // Modal Logic
    submitBtn.addEventListener('click', () => {
        const studentClass = document.getElementById('student-class').value;
        const studentNumber = document.getElementById('student-number').value;
        const nameEn = document.getElementById('name-en').value;
        const nameJp = document.getElementById('name-jp').value;
        const writingPrompt = document.getElementById('writing-prompt').value;
        const text = essayInput.value.trim();

        if (!studentClass || !studentNumber || !nameEn || !nameJp || !writingPrompt || !text) {
            alert('Please fill in all student information, the prompt, and write your essay.');
            return;
        }

        // Regex check
        if (!/^[a-zA-Z0-9]+$/.test(studentNumber)) {
            alert('Student Number must be alphanumeric without spaces.');
            return;
        }

        previewText.textContent = text;
        confirmModal.classList.remove('hidden');
    });

    cancelBtn.addEventListener('click', () => {
        confirmModal.classList.add('hidden');
    });

    finalSubmitBtn.addEventListener('click', () => {
        completeSubmission();
    });

    function completeSubmission() {
        const finalCount = updateWordCount();
        const essayText = essayInput.value;

        const payload = {
            studentClass: document.getElementById('student-class').value,
            studentNumber: document.getElementById('student-number').value,
            nameEn: document.getElementById('name-en').value,
            nameJp: document.getElementById('name-jp').value,
            writingPrompt: document.getElementById('writing-prompt').value,
            essay: essayText,
            wordCount: finalCount
        };

        finalWordCountDisplay.textContent = finalCount;

        // Visual feedback for sending
        finalSubmitBtn.textContent = 'Sending...';
        finalSubmitBtn.disabled = true;

        // Replace with your GAS Web App URL
        const GAS_URL = 'https://script.google.com/a/macros/gs.seito-fku.ed.jp/s/AKfycbwTtWdeqtmrDcfZOXBzrwihRLYzbPAQDw8-UlL2o9e_bt28YzH2pm2x1jStkmx-5Vh45Q/exec';

        fetch(GAS_URL, {
            method: 'POST',
            mode: 'no-cors',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(payload)
        })
            .then(() => {
                confirmModal.classList.add('hidden');
                successScreen.classList.remove('hidden');
                clearInterval(timerInterval);
            })
            .catch(error => {
                console.error('Error:', error);
                alert('Submission failed. Please try again.');
                finalSubmitBtn.textContent = 'Confirm and Submit';
                finalSubmitBtn.disabled = false;
            });
    }

    function autoSubmit() {
        alert('Time is up! Your essay is being submitted.');
        completeSubmission();
    }
});
