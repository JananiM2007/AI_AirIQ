// --------------------------------------------------
// API base URL
//
// Reads VITE_API_URL from the environment (set this in a .env file,
// or as a real environment variable in your deployment platform) so
// the same build can point at different backends without code
// changes. Falls back to localhost for local development.
// --------------------------------------------------

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

const TOKEN_KEY = "airiq_token";
const USER_KEY = "airiq_user";

// --------------------------------------------------
// Auth token storage
// --------------------------------------------------

export function getToken() {
    return localStorage.getItem(TOKEN_KEY);
}

export function getStoredUser() {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
}

export function storeSession(token, user) {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearSession() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
}

async function handleResponse(response) {
    if (!response.ok) {
        const error = await response.json().catch(() => ({}));

        // FastAPI validation errors (422) come back as an array under
        // `detail` rather than a plain string — normalize both shapes.
        let message = "API request failed";

        if (typeof error.detail === "string") {
            message = error.detail;
        } else if (Array.isArray(error.detail)) {
            message = error.detail
                .map((item) => item.msg || JSON.stringify(item))
                .join(" ");
        }

        const err = new Error(message);
        err.status = response.status;
        throw err;
    }

    return response.json();
}

function authHeaders() {
    const token = getToken();
    return token ? { Authorization: `Bearer ${token}` } : {};
}


// -----------------------
// Health
// -----------------------

export async function checkBackendHealth() {
    const response = await fetch(
        `${API_BASE_URL}/health`
    );

    return handleResponse(response);
}


// --------------------------------------------------
// Authentication
// --------------------------------------------------

export async function signup({ name, email, password, city, role = "citizen", adminCode }) {
    const response = await fetch(`${API_BASE_URL}/auth/signup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            name,
            email,
            password,
            city,
            role,
            admin_code: adminCode
        })
    });

    const data = await handleResponse(response);
    storeSession(data.access_token, data.user);
    return data;
}

export async function login({ email, password }) {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
    });

    const data = await handleResponse(response);
    storeSession(data.access_token, data.user);
    return data;
}

export async function fetchCurrentUser() {
    const response = await fetch(`${API_BASE_URL}/auth/me`, {
        headers: { ...authHeaders() }
    });

    return handleResponse(response);
}

export function logout() {
    clearSession();
}


// -----------------------
// Prediction
// -----------------------

export async function predictAQI(features) {
    const response = await fetch(
        `${API_BASE_URL}/predict`,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                features: features
            })
        }
    );

    return handleResponse(response);
}


// -----------------------
// Analysis
// -----------------------

export async function analyseAQI(city, station, features) {

    const response = await fetch(`${API_BASE_URL}/analyse`, {

        method: "POST",

        headers: {
            "Content-Type": "application/json"
        },

        body: JSON.stringify({

            city,

            station,

            features

        })

    });

    return handleResponse(response);

}

// -----------------------
// Recommendations
// -----------------------

export async function getRecommendations(features) {
    const response = await fetch(
        `${API_BASE_URL}/recommend`,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                features: features
            })
        }
    );

    return handleResponse(response);
}


// -----------------------
// Simulation
// -----------------------

export async function simulateAQI(
    features,
    modifications
) {

    const response = await fetch(
        `${API_BASE_URL}/simulate`,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                features: features,
                modifications: modifications
            })
        }
    );

    return handleResponse(response);
}

// --------------------------------------------------
// Dataset Cities
// --------------------------------------------------

export async function getCities() {
    const response = await fetch(
        `${API_BASE_URL}/data/cities`
    );

    return handleResponse(response);
}


// --------------------------------------------------
// Dataset Stations
// --------------------------------------------------

export async function getStations(city) {
    const response = await fetch(
        `${API_BASE_URL}/data/stations?city=${encodeURIComponent(city)}`
    );

    return handleResponse(response);
}


// --------------------------------------------------
// Dataset Records
//
// month/day are optional server-side — only append them to the
// query string when actually provided, otherwise FastAPI rejects
// the literal string "undefined" as an invalid int.
// --------------------------------------------------

export async function getRecords(city, station, month, day) {

    const params = new URLSearchParams({ city, station });

    if (month !== undefined && month !== null) {
        params.append("month", String(month));
    }

    if (day !== undefined && day !== null) {
        params.append("day", String(day));
    }

    const response = await fetch(
        `${API_BASE_URL}/data/records?${params.toString()}`
    );

    return handleResponse(response);
}


// --------------------------------------------------
// Dataset-Based AQI Prediction
// --------------------------------------------------

export async function predictFromDataset(
    city,
    station,
    month,
    day,
    hour
) {

    const params = new URLSearchParams({
        city,
        station,
        month: String(month),
        day: String(day),
        hour: String(hour)
    });

    const response = await fetch(
        `${API_BASE_URL}/data/predict?${params.toString()}`
    );

    return handleResponse(response);
}


// --------------------------------------------------
// Map: all stations, most recent AQI + color
// --------------------------------------------------

export async function getMapStations() {
    const response = await fetch(`${API_BASE_URL}/data/map-stations`);
    return handleResponse(response);
}


// --------------------------------------------------
// Admin aggregates
// --------------------------------------------------

export async function getCitySummary() {
    const response = await fetch(`${API_BASE_URL}/data/summary`);
    return handleResponse(response);
}

export async function getHighRiskZones(limit = 5) {
    const response = await fetch(`${API_BASE_URL}/data/high-risk?limit=${limit}`);
    return handleResponse(response);
}

export async function getLiveAlerts(limit = 6, threshold = 150) {
    const response = await fetch(
        `${API_BASE_URL}/data/live-alerts?limit=${limit}&threshold=${threshold}`
    );
    return handleResponse(response);
}
