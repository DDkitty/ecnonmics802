"""管理员在本机运行，私下交付密钥，在 D1 控制台执行输出的 SQL。"""
import hashlib
import secrets

key = secrets.token_hex(32)
digest = hashlib.sha256(key.encode()).hexdigest()
print("用户密钥（请私下交付）", key)
print(f"INSERT INTO invitations (digest) VALUES ('{digest}');")
