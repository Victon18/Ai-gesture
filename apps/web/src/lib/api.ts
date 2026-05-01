import axios from "axios";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

export interface Device {
  name: string;
  state: boolean;
  level: number;
}

export interface AllDevicesResponse {
  devices: Record<string, Device>;
  timestamp: string;
}

export interface ControlRequest {
  device: string;
  action: "on" | "off" | "toggle" | "increase" | "decrease";
}

export interface ControlResponse {
  device: string;
  state: boolean;
  level: number;
  message: string;
}

export const deviceAPI = {
  getAll: async (): Promise<AllDevicesResponse> => {
    const response = await apiClient.get("/devices/");
    return response.data;
  },

  getDevice: async (deviceName: string): Promise<Device> => {
    const response = await apiClient.get(`/devices/${deviceName}`);
    return response.data;
  },

  control: async (request: ControlRequest): Promise<ControlResponse> => {
    const response = await apiClient.post("/control/", request);
    return response.data;
  },

  allOff: async () => {
    const response = await apiClient.post("/control/all-off");
    return response.data;
  },

  batch: async (requests: ControlRequest[]) => {
    const response = await apiClient.post("/control/batch", requests);
    return response.data;
  },
};
