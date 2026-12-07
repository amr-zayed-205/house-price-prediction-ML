from pydantic import BaseModel, Field


class PredictionRequest(BaseModel):
    carpet_area_sqft: float = Field(gt=0, description="Carpet area in square feet. Must be positive.")
    floor_num: int = Field(description="Floor number. Negative values are basements.")
    bathroom_num: float
    balcony_num: float
    location_grouped: str = Field(
        description="Locality bucket used at training time (see frontend/src/locations.json). "
        "Unknown values are accepted and treated as 'other'."
    )
    Furnishing: str
    Transaction: str
    Ownership: str
    facing: str


class PredictionResponse(BaseModel):
    predicted_price: float
