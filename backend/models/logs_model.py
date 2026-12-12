from dataclasses import dataclass, asdict
from datetime import datetime

@dataclass
class Transaction:
    id: int
    type: str
    product_id: str
    from_location_id: str
    to_location_id: str
    quantity: int
    reference: str
    note: str
    submission_id: str
    stocktake_id: int
    user_id: int
    created_at: datetime

    @classmethod
    def from_row(cls, columns, row):
        return cls(**dict(zip(columns, row)))

    def to_dict(self):
         return asdict(self)
