## 启用手机号注册

1. 在 Cloudflare 创建 D1 数据库，在其控制台执行 schema.sql。
2. 创建使用 ES module 格式的 Worker，上传 worker.mjs，将 D1 数据库绑定为 DB，然后部署。
3. 将 Worker 的 HTTPS 根地址填入项目 index.html 中 registration-api 的 content 属性，并更新网站。
4. 每发放一枚密钥，在本机运行 python3 registration/issue-key.py。在 D1 控制台执行输出的 INSERT 语句，再将用户密钥私下交给对应用户。请勿把输出保存到网站目录。
5. 用户在登录卡片中选择「使用密钥注册」。注册成功后用手机号和同一枚密钥登录。
