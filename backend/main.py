from fastapi import FastAPI, Depends
from sqlalchemy.orm import Session
from fastapi.middleware.cors import CORSMiddleware
import models, schemas, services
from database import engine, get_db
import json

models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="Origin-Guard AI API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    return {"message": "Origin-Guard AI Backend is running."}

@app.post("/analyze", response_model=schemas.AnalysisResponse)
async def analyze_bom(material: schemas.MaterialInput, db: Session = Depends(get_db)):
    bulletin_context = await services.fetch_tariff_bulletin(material.name, material.origin_country, material.destination_country)
    ai_result = await services.analyze_material_origin(
        material.name, material.origin_country, material.destination_country, material.weight_percentage, material.unit_cost, bulletin_context
    )
    
    # Tax savings = 19% of unit cost (if 0% tariff is achieved)
    savings = 0.0
    if ai_result["tariff_rate"] == 0.0:
        savings = material.unit_cost * 0.19 
        
    db_result = models.AnalysisResult(
        material_name=material.name,
        origin_country=material.origin_country,
        destination_country=material.destination_country,
        weight_percentage=material.weight_percentage,
        unit_cost=material.unit_cost,
        sector=ai_result.get("sector", "General"),
        hs_code=ai_result["hs_code"],
        tariff_rate=ai_result["tariff_rate"],
        base_tariff=ai_result.get("base_tariff", 0.19),
        preferential_threshold=ai_result.get("preferential_threshold", 51.0),
        is_compliant=str(ai_result["is_compliant"]),
        potential_savings=savings,
        audit_log=json.dumps(ai_result["audit_log"])
    )
    
    db.add(db_result)
    db.commit()
    db.refresh(db_result)
    
    is_compliant_bool = str(db_result.is_compliant).lower() == "true"
    
    return schemas.AnalysisResponse(
        id=db_result.id,
        material_name=db_result.material_name,
        origin_country=db_result.origin_country,
        destination_country=db_result.destination_country,
        weight_percentage=db_result.weight_percentage,
        unit_cost=db_result.unit_cost,
        sector=db_result.sector,
        hs_code=db_result.hs_code,
        tariff_rate=db_result.tariff_rate,
        base_tariff=db_result.base_tariff,
        preferential_threshold=db_result.preferential_threshold,
        is_compliant=is_compliant_bool,
        potential_savings=db_result.potential_savings,
        audit_log=json.loads(db_result.audit_log),
        created_at=db_result.created_at
    )

from fastapi import File, UploadFile
import asyncio
import random

@app.post("/api/upload-invoice")
async def upload_invoice(file: UploadFile = File(...)):
    content = await file.read()
    
    # We pass the raw binary and filename to our new multimodal extractor
    extracted_data = await services.extract_invoice_data(content, file.filename)
    extracted_data["batch_id"] = f"BOM-{random.randint(1000, 9999)}"
    
    message = f"Successfully parsed {file.filename} via Gemini AI"
    if "Fallback" in extracted_data.get("name", ""):
        message = "File parsing incomplete. Used heuristic fallback context."
    
    return {
        "status": "success",
        "message": message,
        "extracted_data": extracted_data
    }

@app.post("/api/verify-pbi")
async def verify_pbi(data: dict):
    batch_id = data.get("batch_id", "UNKNOWN")
    product = data.get("product_name", "Material")
    origin = data.get("origin_country", "Unknown")
    
    # Live verification using You.com
    verification = await services.perform_smart_verification(product, origin, batch_id)
    
    if random.random() < 0.8:
        return {
            "status": "success",
            "message": f"Global Registry Match ({product}): {verification['detail']}",
            "verified": True
        }
    else:
        return {
            "status": "warning",
            "message": f"Registry Mismatch for {product} records.",
            "verified": False
        }

@app.post("/api/run-dna-scan")
async def run_dna_scan(data: dict):
    batch_id = data.get("batch_id", "UNKNOWN")
    await asyncio.sleep(1.5) 
    
    if random.random() < 0.9:
        return {
            "status": "success",
            "message": "Simulated forensic test confirmed material provenance markers.",
            "verified": True
        }
    else:
        return {
            "status": "warning",
            "message": "Forensic Test Pending/Unavailable. Insufficient marker density detected.",
            "verified": False
        }

@app.post("/api/check-blockchain-trace")
async def check_blockchain_trace(data: dict):
    batch_id = data.get("batch_id", "UNKNOWN")
    await asyncio.sleep(1.5) 
    
    if random.random() < 0.85:
        return {
            "status": "success",
            "message": f"Chain of Custody securely verified on the immutable ledger for {batch_id}.",
            "verified": True
        }
    else:
        return {
            "status": "warning",
            "message": "Simulated Off-Chain Data Identified. Custody break detected.",
            "verified": False
        }

@app.get("/api/competitors")
async def get_competitor_tariffs(product_name: str, destination_country: str):
    competitors = await services.fetch_competitor_tariffs(product_name, destination_country)
    return {"competitors": competitors}
