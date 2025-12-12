from abc import ABC,abstractmethod

class CarriersInterfaceDAO(ABC):
    
    @abstractmethod
    async def get_top_bottom_by_cancelled_ratio(self,sort_order, n: int = 10) -> list: 
        pass

    @abstractmethod
    async def get_top_bottom_by_delayed_ratio(self,sort_order, n: int = 10) -> list: 
        pass
