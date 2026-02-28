from pydantic import BaseModel
from typing import List
import datetime

class MaterialInput(BaseModel):
    name: str
    origin_country: str
    destination_country: str = "USA"
    weight_percentage: float
    unit_cost: float

class AuditLogEntry(BaseModel):
    step: str
    detail: str
    status: str

class AnalysisResponse(BaseModel):
    id: int
    material_name: str
    origin_country: str
    destination_country: str
    weight_percentage: float
    unit_cost: float
    sector: str
    hs_code: str
    tariff_rate: float
    base_tariff: float = 0.19
    preferential_threshold: float = 51.0
    is_compliant: bool
    potential_savings: float
    audit_log: List[AuditLogEntry]
    created_at: datetime.datetime
    
    class Config:
        from_attributes = True
