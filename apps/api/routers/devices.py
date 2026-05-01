from fastapi import APIRouter
from datetime import datetime
from models import AllDevicesResponse, Device

from services import device_service

router = APIRouter(prefix="/devices", tags=["devices"])

@router.get("/", response_model=AllDevicesResponse)
async def get_all_devices():
    """Get all device states"""
    devices_data = device_service.get_all_devices()
    devices_obj = {
        name: Device(
            name=name,
            state=data["state"],
            level=data["level"]
        )
        for name, data in devices_data.items()
    }
    return AllDevicesResponse(
        devices=devices_obj,
        timestamp=datetime.now().isoformat()
    )

@router.get("/{device_name}")
async def get_device(device_name: str):
    """Get specific device state"""
    device = device_service.get_device(device_name)
    if not device:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail=f"Device '{device_name}' not found")
    
    return {
        "device": device_name.lower(),
        "state": device["state"],
        "level": device["level"],
        "timestamp": datetime.now().isoformat()
    }
