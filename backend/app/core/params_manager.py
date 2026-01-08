from app.core.websocket_manager import WebsocketManager

class ParamManager():
    def __init__(self,allowed_params:dict):
        self.allowed_params=allowed_params
        self.websocket_dict={}
    

    def validate_params(self,params:dict):
        for key,expected_type in self.allowed_params.items():
            if not key in params.keys():
                return False
            if not isinstance(params[key],expected_type):
                return False
        return True

        
    def get_hash_and_websocket_manager(self,params_dict:dict):
        param_hash=hash(tuple(sorted(params_dict.items())))
        if param_hash in self.websocket_dict.keys():
            return (None,self.websocket_dict[param_hash])
        websocket_manager=WebsocketManager()
        self.websocket_dict[param_hash]=websocket_manager
        return (param_hash,websocket_manager)
    
    
    def delete_websocket(self,hash):
        self.websocket_dict.pop(hash,None)

        


