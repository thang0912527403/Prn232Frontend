const API_BASE_URL = 'https://localhost:7244';

// Cookie helper functions
function setCookie(name, value, days = 7) {
    const expires = new Date();
    expires.setTime(expires.getTime() + days * 24 * 60 * 60 * 1000);
    document.cookie = `${name}=${value};expires=${expires.toUTCString()};path=/;SameSite=Lax`;
}

function getCookie(name) {
    const nameEQ = name + "=";
    const ca = document.cookie.split(';');
    for (let i = 0; i < ca.length; i++) {
        let c = ca[i];
        while (c.charAt(0) === ' ') c = c.substring(1, c.length);
        if (c.indexOf(nameEQ) === 0) return c.substring(nameEQ.length, c.length);
    }
    return null;
}

function deleteCookie(name) {
    document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 UTC;path=/;`;
}

// Toggle password visibility
function togglePassword(inputId, iconElement) {
    const input = document.getElementById(inputId);
    const icon = iconElement.querySelector('i');

    if (input.type === 'password') {
        input.type = 'text';
        icon.classList.remove('bi-eye');
        icon.classList.add('bi-eye-slash');
    } else {
        input.type = 'password';
        icon.classList.remove('bi-eye-slash');
        icon.classList.add('bi-eye');
    }
}

// Check password strength
function checkPasswordStrength(password) {
    let strength = 0;
    const strengthBar = document.getElementById('passwordStrengthBar');

    if (password.length >= 8) strength += 25;
    if (password.match(/[a-z]/)) strength += 25;
    if (password.match(/[A-Z]/)) strength += 25;
    if (password.match(/[0-9]/)) strength += 25;

    strengthBar.style.width = strength + '%';

    if (strength <= 25) {
        strengthBar.style.backgroundColor = '#dc3545';
    } else if (strength <= 50) {
        strengthBar.style.backgroundColor = '#fd7e14';
    } else if (strength <= 75) {
        strengthBar.style.backgroundColor = '#ffc107';
    } else {
        strengthBar.style.backgroundColor = '#28a745';
    }

    return strength;
}

// Check password match
function checkPasswordMatch() {
    const password = document.getElementById('registerPassword').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    const matchIcon = document.getElementById('passwordMatchIcon');
    const errorMsg = document.getElementById('passwordMatchError');
    const successMsg = document.getElementById('passwordMatchSuccess');
    const submitBtn = document.getElementById('registerSubmitBtn');

    if (confirmPassword === '') {
        matchIcon.classList.add('d-none');
        errorMsg.classList.add('d-none');
        successMsg.classList.add('d-none');
        return;
    }

    if (password === confirmPassword) {
        matchIcon.className = 'bi bi-check-circle-fill text-success password-match-icon';
        matchIcon.classList.remove('d-none');
        errorMsg.classList.add('d-none');
        successMsg.classList.remove('d-none');
        submitBtn.disabled = false;
    } else {
        matchIcon.className = 'bi bi-x-circle-fill text-danger password-match-icon';
        matchIcon.classList.remove('d-none');
        errorMsg.classList.remove('d-none');
        successMsg.classList.add('d-none');
        submitBtn.disabled = true;
    }
}

// Password strength checker event
document.getElementById('registerPassword')?.addEventListener('input', (e) => {
    checkPasswordStrength(e.target.value);
    checkPasswordMatch();
});

// Password match checker event
document.getElementById('confirmPassword')?.addEventListener('input', checkPasswordMatch);

// Show alert message
function showAlert(elementId, message, type = 'success') {
    const alertDiv = document.getElementById(elementId);
    alertDiv.innerHTML = `
                <div class="alert alert-${type} alert-dismissible fade show" role="alert">
                    <i class="bi bi-${type === 'success' ? 'check-circle' : 'exclamation-circle'} me-2"></i>
                    ${message}
                    <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
                </div>
            `;
}

// Login Form Handler
document.getElementById('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    const username = document.getElementById('loginUsername').value;
    const password = document.getElementById('loginPassword').value;
    const btnText = document.getElementById('loginBtnText');
    const spinner = document.getElementById('loginSpinner');

    btnText.classList.add('d-none');
    spinner.classList.remove('d-none');

    try {
        const response = await fetch(`${API_BASE_URL}/Auth/Login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                UserName: username,
                Password: password
            })
        });

        const data = await response.json();

        if (data.status === 200) {
            setCookie('accessToken', data.accessToken, 7);
            setCookie('refreshToken', data.refreshToken, 7);

            showAlert('loginAlert', 'Đăng nhập thành công! Đang chuyển hướng...', 'success');

            setTimeout(() => {
                window.location.href = '/home';
            }, 1500);
        } else {
            showAlert('loginAlert', data.detail || 'Đăng nhập thất bại. Vui lòng kiểm tra lại thông tin!', 'danger');
        }
    } catch (error) {
        showAlert('loginAlert', 'Có lỗi xảy ra. Vui lòng thử lại sau!', 'danger');
        console.error('Login error:', error);
    } finally {
        btnText.classList.remove('d-none');
        spinner.classList.add('d-none');
    }
});

// Register Form Handler
document.getElementById('registerForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    const username = document.getElementById('registerUsername').value;
    const email = document.getElementById('registerEmail').value;
    const password = document.getElementById('registerPassword').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    const btnText = document.getElementById('registerBtnText');
    const spinner = document.getElementById('registerSpinner');

    // Validate password match
    if (password !== confirmPassword) {
        showAlert('registerAlert', 'Mật khẩu xác nhận không khớp!', 'danger');
        return;
    }

    // Validate password strength
    const strength = checkPasswordStrength(password);
    if (strength < 75) {
        showAlert('registerAlert', 'Mật khẩu chưa đủ mạnh. Vui lòng sử dụng mật khẩu có chữ hoa, chữ thường và số!', 'danger');
        return;
    }

    btnText.classList.add('d-none');
    spinner.classList.remove('d-none');

    try {
        const response = await fetch(`${API_BASE_URL}/Auth/Register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                UserName: username,
                Password: password,
                Email: email,
            })
        });

        const data = await response.json();

        if (data.status === 200) {
            showAlert('registerAlert', 'Đăng ký thành công! Bạn có thể đăng nhập ngay.', 'success');

            setTimeout(() => {
                const modal = bootstrap.Modal.getInstance(document.getElementById('registerModal'));
                modal.hide();
                document.getElementById('registerForm').reset();
                document.getElementById('registerAlert').innerHTML = '';
                document.getElementById('passwordStrengthBar').style.width = '0';
                document.getElementById('passwordMatchIcon').classList.add('d-none');
                document.getElementById('passwordMatchError').classList.add('d-none');
                document.getElementById('passwordMatchSuccess').classList.add('d-none');

                document.getElementById('loginUsername').value = username;
                showAlert('loginAlert', 'Tài khoản đã được tạo thành công. Vui lòng đăng nhập!', 'success');
            }, 2000);
        } else {
            showAlert('registerAlert', data.detail || 'Đăng ký thất bại. Vui lòng thử lại!', 'danger');
        }
    } catch (error) {
        showAlert('registerAlert', 'Có lỗi xảy ra. Vui lòng thử lại sau!', 'danger');
        console.error('Register error:', error);
    } finally {
        btnText.classList.remove('d-none');
        spinner.classList.add('d-none');
    }
});

// Clear alerts when modal is closed
document.getElementById('registerModal').addEventListener('hidden.bs.modal', () => {
    document.getElementById('registerAlert').innerHTML = '';
    document.getElementById('registerForm').reset();
    document.getElementById('passwordStrengthBar').style.width = '0';
    document.getElementById('passwordMatchIcon').classList.add('d-none');
    document.getElementById('passwordMatchError').classList.add('d-none');
    document.getElementById('passwordMatchSuccess').classList.add('d-none');
    document.getElementById('registerSubmitBtn').disabled = false;
});

// Check if already logged in
window.addEventListener('DOMContentLoaded', () => {
    const token = getCookie('accessToken');
    if (token) {
        console.log('User already logged in');
        // window.location.href = '/home'; // Uncomment để tự động chuyển hướng
    }
});