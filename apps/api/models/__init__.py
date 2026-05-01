from pydantic import BaseModel, Field
from typing import Literal

class Device(BaseModel):
    name: str
    state: bool
    level: int = Field(default=50, ge=0, le=100)

class ControlRequest(BaseModel):
    device: str = Field(..., description="Device name: light, fan, tv, ac, speaker")
    action: Literal["on", "off", "toggle", "increase", "decrease"] = Field(...)

class DeviceStateResponse(BaseModel):
    device: str
    state: bool
    level: int = Field(default=50, ge=0, le=100)
    message: str

class AllDevicesResponse(BaseModel):
    devices: dict[str, Device]
    timestamp: str
