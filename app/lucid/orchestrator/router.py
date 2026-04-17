from app.lucid.modules.nlu.processor import NLUProcessor

class OrchestratorRouter:
    def __init__(self, nlu_processor: NLUProcessor):
        self.nlu = nlu_processor

    def route(self, query: str) -> dict:
        """
        Decides the execution path using NLU.
        """
        route_info = self.nlu.process(query)
        return route_info
