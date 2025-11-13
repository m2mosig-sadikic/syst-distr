from abc import ABC,abstractmethod

class StatsGlobalInterfaceDAO(ABC):
    @abstractmethod
    async def find_all() -> dict:
        pass