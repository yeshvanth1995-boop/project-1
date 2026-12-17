def test_trip_crud_and_ownership(client, auth_headers):
    create = client.post(
        "/api/trips",
        headers=auth_headers,
        json={
            "trip_name": "Big Sur Weekend",
            "starting_location": "San Francisco, CA",
            "destination": "Big Sur, CA",
            "start_date": "2026-07-10",
            "end_date": "2026-07-12",
            "total_budget": 1200,
            "travelers_count": 2,
            "itinerary_days": [],
        },
    )
    assert create.status_code == 201
    trip_id = create.json()["id"]

    # Second user cannot access first user's trip
    other = client.post(
        "/api/auth/register",
        json={"name": "Bob", "email": "bob@example.com", "password": "password123"},
    )
    other_headers = {"Authorization": f"Bearer {other.json()['access_token']}"}
    forbidden = client.get(f"/api/trips/{trip_id}", headers=other_headers)
    assert forbidden.status_code == 403

    # Owner can delete
    deleted = client.delete(f"/api/trips/{trip_id}", headers=auth_headers)
    assert deleted.status_code == 204


def test_favorites_crud(client, auth_headers):
    add = client.post(
        "/api/favorites",
        headers=auth_headers,
        json={
            "place_name": "Bixby Creek Bridge",
            "place_id": "demo_place_bixby_creek_bridge",
            "address": "Cabrillo Hwy, Big Sur, CA",
            "category": "attraction",
        },
    )
    assert add.status_code == 201

    listing = client.get("/api/favorites", headers=auth_headers)
    assert listing.status_code == 200
    assert len(listing.json()) == 1

    removed = client.delete("/api/favorites/demo_place_bixby_creek_bridge", headers=auth_headers)
    assert removed.status_code == 204
