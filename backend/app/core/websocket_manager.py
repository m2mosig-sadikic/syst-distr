from backend.app.core.metrics import WS_MESSAGES_TOTAL
from fastapi import WebSocket
from app.core.logger import logger

class WebsocketManager:
    def __init__(self):
        self.connections=[]

    async def connect(self,ws : WebSocket):
        if not ws in self.connections:
            self.connections.append(ws)

    async def disconnect(self,ws : WebSocket):
        self.connections.remove(ws)
    
    async def broadcast(self,message: dict):
        for ws in self.connections[:]:
            try:
                await ws.send_json(message)
                WS_MESSAGES_TOTAL.inc() # SRE : On compte un message envoyé
            except:
                logger.warning("WebsocketManager.broadcast : Connection lost durring broadcast")
                await self.disconnect(ws)

