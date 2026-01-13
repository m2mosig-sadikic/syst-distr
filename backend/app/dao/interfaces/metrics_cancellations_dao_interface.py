from abc import ABC,abstractmethod

class MetricsCancellationsInterfaceDAO(ABC):
    @abstractmethod
    async def find_all() -> dict:
        pass