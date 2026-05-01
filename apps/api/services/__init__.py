from datetime import datetime
from typing import Dict

class DeviceService:
    """In-memory device state management"""
    
    def __init__(self):
        self.devices: Dict[str, dict] = {
            "light": {"state": False, "level": 50},
            "fan": {"state": False, "level": 50},
            "tv": {"state": False, "level": 50},
            "ac": {"state": False, "level": 50},
            "speaker": {"state": False, "level": 50},
        }
    
    def get_all_devices(self) -> Dict[str, dict]:
        """Get all device states"""
        return self.devices.copy()
    
    def get_device(self, device_name: str) -> dict | None:
        """Get specific device state"""
        return self.devices.get(device_name.lower())
    
    def toggle_device(self, device_name: str) -> dict | None:
        """Toggle device on/off"""
        device = self.get_device(device_name)
        if device:
            device["state"] = not device["state"]
            return device
        return None
    
    def turn_on(self, device_name: str) -> dict | None:
        """Turn device on"""
        device = self.get_device(device_name)
        if device:
            device["state"] = True
            return device
        return None
    
    def turn_off(self, device_name: str) -> dict | None:
        """Turn device off"""
        device = self.get_device(device_name)
        if device:
            device["state"] = False
            return device
        return None
    
    def turn_all_off(self) -> Dict[str, dict]:
        """Turn all devices off (emergency)"""
        for device in self.devices.values():
            device["state"] = False
        return self.devices.copy()
    
    def increase_level(self, device_name: str) -> dict | None:
        """Increase device level (e.g., fan speed)"""
        device = self.get_device(device_name)
        if device:
            device["level"] = min(100, device["level"] + 10)
            return device
        return None
    
    def decrease_level(self, device_name: str) -> dict | None:
        """Decrease device level (e.g., fan speed)"""
        device = self.get_device(device_name)
        if device:
            device["level"] = max(0, device["level"] - 10)
            return device
        return None

# Global service instance
device_service = DeviceService()
