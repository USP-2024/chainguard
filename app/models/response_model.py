from pydantic import BaseModel
from typing import List

class Issue(BaseModel):
    type: str
    severity: str
    reason: str

class ResponseModel(BaseModel):
    score: int
    classification: str
    issues: List[Issue]