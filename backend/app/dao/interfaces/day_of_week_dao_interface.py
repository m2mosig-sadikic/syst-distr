from abc import ABC,abstractmethod

class DayOfWeekInterfaceDAO(ABC):
    @abstractmethod
    async def find_all() -> dict:
        pass