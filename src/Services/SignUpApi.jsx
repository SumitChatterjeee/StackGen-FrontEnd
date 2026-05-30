import axios from "axios";

const BASE_URL = "http://localhost:8080"; // your backend

export default async function SignUpApi(userData) {
  const response = await axios.post(
    `${BASE_URL}/api/auth/signup`,
    userData
  );

  return response.data;
}