import pandas as pd
from app.schemas.prediction import PredictionRequest

def preprocess_input(request: PredictionRequest) -> pd.DataFrame:
    # نقوم بتحويل البيانات القادمة من الـ API إلى DataFrame بصف واحد
    # تم إزالة TOP_LOCATIONS لأن الـ Pipeline الجديد (OneHotEncoder) يتعامل معها تلقائياً
    
    # نستخدم dict() أو model_dump() حسب إصدار Pydantic
    data = request.model_dump() if hasattr(request, "model_dump") else request.dict()
    
    return pd.DataFrame([data])