from abc import ABC,abstractmethod

class AirportsInterfaceDAO(ABC):
    
    @abstractmethod
    async def get_top_bottom_by_arrivals_average(self,sort_order,month, n: int = 10) -> list: 
        pass

    @abstractmethod
    async def get_average_month_arrival_by_airport(self,airport:str)-> list:
        pass

