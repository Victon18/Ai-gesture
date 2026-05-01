from fastapi import APIRouter, HTTPException
from datetime import datetime
from models import ControlRequest, DeviceStateResponse
from services import device_service

router = APIRouter(prefix="/control", tags=["control"])

@router.post("/", response_model=DeviceStateResponse)
async def control_device(request: ControlRequest):
    """Control a device"""
    device_name = request.device.lower()
    action = request.action.lower()
    
    # Validate device exists
    device = device_service.get_device(device_name)
    if not device:
        raise HTTPException(status_code=404, detail=f"Device '{device_name}' not found")
    
    # Execute action
    if action == "toggle":
        updated = device_service.toggle_device(device_name)
        message = f"Device '{device_name}' toggled to {'ON' if updated['state'] else 'OFF'}"
    elif action == "on":
        updated = device_service.turn_on(device_name)
        message = f"Device '{device_name}' turned ON"
    elif action == "off":
        updated = device_service.turn_off(device_name)
        message = f"Device '{device_name}' turned OFF"
    elif action == "increase":
        updated = device_service.increase_level(device_name)
        message = f"Device '{device_name}' level increased to {updated['level']}%"
    elif action == "decrease":
        updated = device_service.decrease_level(device_name)
        message = f"Device '{device_name}' level decreased to {updated['level']}%"
    else:
        raise HTTPException(status_code=400, detail=f"Unknown action '{action}'")
    
    return DeviceStateResponse(
        device=device_name,
        state=updated["state"],
        level=updated["level"],
        message=message
    )

@router.post("/all-off")
async def turn_all_off():
    """Turn all devices off (emergency)"""
    device_service.turn_all_off()
    return {
        "message": "All devices turned OFF",
        "timestamp": datetime.now().isoformat()
    }

@router.post("/batch")
async def batch_control(requests: list[ControlRequest]):
    """Control multiple devices at once"""
    results = []
    
    for req in requests:
        try:
            device_name = req.device.lower()
            action = req.action.lower()
            device = device_service.get_device(device_name)
            
            if not device:
                results.append({
                    "device": device_name,
                    "status": "error",
                    "message": f"Device not found"
                })
                continue
            
            if action == "toggle":
                updated = device_service.toggle_device(device_name)
            elif action == "on":
                updated = device_service.turn_on(device_name)
            elif action == "off":
                updated = device_service.turn_off(device_name)
            elif action == "increase":
                updated = device_service.increase_level(device_name)
            elif action == "decrease":
                updated = device_service.decrease_level(device_name)
            else:
                results.append({
                    "device": device_name,
                    "status": "error",
                    "message": f"Unknown action '{action}'"
                })
                continue
            
            results.append({
                "device": device_name,
                "status": "success",
                "state": updated["state"],
                "level": updated["level"]
            })
        except Exception as e:
            results.append({
                "device": req.device,
                "status": "error",
                "message": str(e)
            })
    
    return {
        "results": results,
        "timestamp": datetime.now().isoformat()
    }
