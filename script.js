// 登录表单提交处理
document.addEventListener('DOMContentLoaded', function() {
    const loginForm = document.getElementById('loginForm');
    
    // 定义有效的账号密码组合
    const validCredentials = [
        { username: 'mu.wenjing', password: 'mu.wenjing' },
        { username: 'zephyr', password: 'zephyr802' },
        { username: 'duan.zhifei', password: 'duan.zhifei' },
        { username: 'ma.jinhao', password: 'ma.jinhao' },
        { username: 'zhang.yifan', password: 'zhang.yifan' },
        { username: 'pan.lei', password: 'pan.lei' }
    ];
    
    // 验证凭据的函数
    function validateCredentials(username, password) {
        return validCredentials.some(cred => 
            cred.username === username && cred.password === password
        );
    }
    
    if (loginForm) {
        const register = document.getElementById('registerForm');
        const phone = document.getElementById('registerPhone');
        const key = document.getElementById('registerKey');
        const status = document.getElementById('authStatus');
        function switchForm(registering) {
            loginForm.hidden = registering;
            register.hidden = !registering;
            document.getElementById('authTitle').textContent = registering ? '用户注册' : '用户登录';
            status.textContent = '';
            key.value = '';
            (registering ? phone : document.getElementById('username')).focus();
        }
        document.getElementById('openRegister').onclick = () => switchForm(true);
        document.getElementById('backToLogin').onclick = () => switchForm(false);
        async function submitAccount(action, number, secret) {
            const api = document.querySelector('meta[name="registration-api"]').content;
            if (!api) {
                status.textContent = '手机号账户服务尚未配置，请联系管理员。';
                return false;
            }
            try {
                const response = await fetch(api.replace(/\/$/, '') + '/' + action, {
                    method: 'POST',
                    headers: {'Content-Type': 'application/json'},
                    body: JSON.stringify({phone: number, key: secret})
                });
                if (response.status === 204) return true;
                if ([400, 403].includes(response.status)) {
                    status.textContent = action === 'register' ? '注册失败，请检查手机号和密钥是否正确或已被使用。' : '手机号或密钥有误。';
                    return false;
                }
            } catch {}
            status.textContent = '暂时无法连接账户服务，请稍后重试。';
            return false;
        }
        register.onsubmit = async event => {
            event.preventDefault();
            const button = register.querySelector('[type=submit]');
            button.disabled = true;
            const number = phone.value.trim();
            const ok = await submitAccount('register', number, key.value.trim());
            button.disabled = false;
            if (ok) {
                switchForm(false);
                document.getElementById('username').value = number;
                document.getElementById('password').value = '';
                document.getElementById('password').focus();
                status.textContent = '注册成功，请输入密钥登录。';
            }
        };
        loginForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const username = document.getElementById('username').value;
            const password = document.getElementById('password').value;
            
            // 验证凭据
            if (/^1[3-9]\d{9}$/.test(username)) {
                if (await submitAccount('login', username, password.trim())) window.location.href = 'main.html';
                return;
            }
            if (validateCredentials(username, password)) {
                // 登录成功，跳转到主页面
                window.location.href = 'main.html';
            } else {
                // 登录失败，显示自定义错误弹窗
                showCustomAlert('账号和密码输入错误！请联系管理员解决');
            }
        });
    }
    
    // 模拟头像点击更换功能
    const avatar = document.getElementById('avatar');
    
    if (avatar) {
        avatar.addEventListener('click', function() {
            // 在实际应用中，这里可以打开文件选择器让用户上传新头像
            alert('点击头像可更换图片\n(此功能在实际应用中会打开文件选择器)');
        });
    }
    
    
    // 导航栏点击效果
    const navItems = document.querySelectorAll('.nav-item');
    if (navItems.length > 0) {
        navItems.forEach(item => {
            item.addEventListener('click', function(e) {
                // 如果是资料汇总页面的选项卡导航项，不处理
                if (this.closest('.materials-nav')) {
                    return;
                }
                
                // 有真实目标的链接交给浏览器导航，不依赖栏目名称名单。
                // 当前页面的高亮由目标页面自身的 HTML 设置。
                const href = this.getAttribute('href');
                if (href && href.trim() && href.trim() !== '#') {
                    return;
                }

                // 未实现的页面，阻止默认跳转行为并提示
                e.preventDefault();
                
                // 在实际应用中，这里会根据点击的导航项加载相应内容
                alert(`您点击了"${this.textContent}"，该功能正在开发中`);
            });
        });
    }
    
    // 自定义弹窗功能
    function showCustomAlert(message) {
        const alert = document.getElementById('customAlert');
        const messageElement = document.getElementById('alertMessage');
        const closeButton = document.getElementById('alertClose');
        
        if (alert && messageElement) {
            messageElement.textContent = message;
            alert.style.display = 'block';
            
            // 点击关闭按钮
            if (closeButton) {
                closeButton.onclick = function() {
                    alert.style.display = 'none';
                };
            }
            
            // 点击弹窗外部关闭
            window.onclick = function(event) {
                if (event.target == alert) {
                    alert.style.display = 'none';
                }
            };
            
            // 按Enter键关闭
            alert.addEventListener('keydown', function(e) {
                if (e.key === 'Enter') {
                    alert.style.display = 'none';
                }
            });
            
            // 设置焦点到关闭按钮
            if (closeButton) {
                closeButton.focus();
            }
        }
    }
});