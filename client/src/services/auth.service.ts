import { apiRequest } from "@/services/api-client";
import type { ApiResponse, AuthPayload, User } from "@/types/api";

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export const authService = {
  register(payload: RegisterRequest): Promise<ApiResponse<AuthPayload>> {
    return apiRequest<AuthPayload>("/auth/register", {
      method: "POST",
      body: payload,
      skipAuth: true,
    });
  },

  login(payload: LoginRequest): Promise<ApiResponse<AuthPayload>> {
    return apiRequest<AuthPayload>("/auth/login", {
      method: "POST",
      body: payload,
      skipAuth: true,
    });
  },

  getMe(): Promise<ApiResponse<User>> {
    return apiRequest<User>("/auth/me", {
      method: "GET",
    });
  },
};
