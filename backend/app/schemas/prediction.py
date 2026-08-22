from pydantic import BaseModel

class PredictionRequest(BaseModel):
    carpet_area_sqft: float
    floor_num: int
    bathroom_num: float
    balcony_num: float
    location_grouped: str
    Furnishing: str
    Transaction: str
    Ownership: str
    facing: str

class PredictionResponse(BaseModel):
    predicted_price: float