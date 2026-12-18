import secrets
import string

def generate_password(length: int = 20, use_symbols: bool = True) -> str:
    """Generates a cryptographically secure random password using secrets."""
    alphabet = string.ascii_letters + string.digits
    if use_symbols:
        alphabet += "!@#$%^&*()-_=+"
    return "".join(secrets.choice(alphabet) for _ in range(length))

if __name__ == "__main__":
    pw = generate_password(20)
    print(f"Generated (20 chars): {pw}")
    assert len(pw) == 20
