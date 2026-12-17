def test_register_login_and_me(client):
    reg = client.post(
        "/api/auth/register",
        json={"name": "Alice", "email": "alice@example.com", "password": "strongpassword1"},
    )
    assert reg.status_code == 201
    data = reg.json()
    assert "access_token" in data
    assert data["user"]["email"] == "alice@example.com"

    # Duplicate email rejected
    dup = client.post(
        "/api/auth/register",
        json={"name": "Alice 2", "email": "alice@example.com", "password": "strongpassword1"},
    )
    assert dup.status_code == 409

    # Login succeeds
    login = client.post(
        "/api/auth/login",
        json={"email": "alice@example.com", "password": "strongpassword1"},
    )
    assert login.status_code == 200
    token = login.json()["access_token"]

    # Protected route works with token
    me = client.get("/api/auth/me", headers={"Authorization": f"Bearer {token}"})
    assert me.status_code == 200
    assert me.json()["name"] == "Alice"

    # Protected route rejects missing token
    unauth = client.get("/api/auth/me")
    assert unauth.status_code == 401
