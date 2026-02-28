from sqlalchemy import Column, Integer, String, Float, DateTime
from database import Base
import datetime

class AnalysisResult(Base):
    __tablename__ = "analysis_results"

    id = Column(Integer, primary_key=True, index=True)
    material_name = Column(String, index=True)
    origin_country = Column(String)
    destination_country = Column(String, default="USA")
    weight_percentage = Column(Float)
    unit_cost = Column(Float)
    
    sector = Column(String, default="General")
    hs_code = Column(String)
    tariff_rate = Column(Float)
    base_tariff = Column(Float, default=0.19)
    preferential_threshold = Column(Float, default=51.0)
    is_compliant = Column(String)
    potential_savings = Column(Float)
    
    audit_log = Column(String) # Stored as JSON string
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
