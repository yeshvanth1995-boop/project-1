def test_places_and_routes_demo_mode(client, auth_headers):
    places = client.get("/api/places/search?query=Big+Sur", headers=auth_headers)
    assert places.status_code == 200
    body = places.json()
    assert body["is_demo_mode"] is True
    assert len(body["places"]) > 0

    route = client.post(
        "/api/routes/directions",
        headers=auth_headers,
        json={"origin": "San Francisco, CA", "destination": "Big Sur, CA"},
    )
    assert route.status_code == 200
    assert route.json()["is_demo_mode"] is True
    assert route.json()["total_distance_km"] > 0


def test_ai_chat_and_itinerary_generation(client, auth_headers):
    chat = client.post(
        "/api/ai/chat",
        headers=auth_headers,
        json={"message": "Plan a 3-day trip from San Francisco to Big Sur for 2 people under $1500"},
    )
    assert chat.status_code == 200
    c_data = chat.json()
    assert c_data["is_demo_mode"] is True
    assert c_data["suggested_itinerary"] is not None
    assert len(c_data["suggested_itinerary"]["itinerary_days"]) == 3

    gen = client.post(
        "/api/ai/generate-itinerary",
        headers=auth_headers,
        json={
            "starting_location": "San Francisco, CA",
            "destination": "Big Sur, CA",
            "start_date": "2026-08-01",
            "end_date": "2026-08-03",
            "total_budget": 1800,
            "travelers_count": 2,
            "interests": ["scenic", "food"],
            "save_trip": True,
        },
    )
    assert gen.status_code == 200
    g_data = gen.json()
    assert g_data["saved_trip_id"] is not None
    assert len(g_data["itinerary_days"]) == 3
    assert g_data["budget_breakdown"]["total_estimated"] > 0
