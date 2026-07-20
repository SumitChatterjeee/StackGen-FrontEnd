import axios from "axios";

const BASE_URL = "http://localhost:8080";

// Fetch available plans from /api/plans
export async function getPlans() {
  const token = localStorage.getItem("token");

  const response = await axios.get(`${BASE_URL}/api/plans`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
}

// Fetch current subscription/user plan
export async function getSubscription() {
  const token = localStorage.getItem("token");

  const response = await axios.get(`${BASE_URL}/api/me/subscription`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
}

// Fetch my subscription usage from /api/me/subscription
export async function getMySubscription() {
  const token = localStorage.getItem("token");

  const response = await axios.get(`${BASE_URL}/api/me/subscription`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
}

// Create subscription / checkout — POST /api/payments/checkout with { planId }
// Returns { url: "https://checkout.stripe.com/..." }
export async function createSubscription(plan) {
  const token = localStorage.getItem("token");

  const response = await axios.post(
    `${BASE_URL}/api/payments/checkout`,
    { planId: plan.id },
    {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    }
  );

  return response.data;
}

// Cancel/downgrade subscription — DELETE /api/subscription
export async function cancelSubscription() {
  const token = localStorage.getItem("token");

  const response = await axios.delete(`${BASE_URL}/api/subscription`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
}