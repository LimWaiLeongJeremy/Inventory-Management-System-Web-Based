from dataclasses import dataclass, asdict

@dataclass
class Product:
    barcode: int
    sku: str
    name: str
    category: str
    unit: str
    reorder_level: int
    quantity: int
    location: str
    location_id: int
    zone: int
    bin: int

    # Method to set data from db to model
    @classmethod
    def from_row(cls, columns, row):
        return cls(**dict(zip(columns, row)))

    def to_dict(self):
        return asdict(self)


@dataclass
class Stocks:
    barcode: int
    sku: str
    name: str
    category: str
    unit: str
    reorder_level: int
    quantity: int
    location: str
    zone: str
    bin: str
    status: str
    location_details: list
    is_active: bool

    @classmethod
    def from_row(cls, columns, row):
        return cls(**dict(zip(columns, row)))

    def to_dict(self):
         return asdict(self)


@dataclass
class Stock_Level:
    product_id: int
    location_id: str
    quantity: int
    bin_id: str

    # Method to set data from db to model
    @classmethod
    def from_row(cls, columns, row):
        return cls(**dict(zip(columns, row)))

    def to_dict(self):
        return asdict(self)


@dataclass
class Product_Detail:
    barcode: int
    sku: str
    name: str
    category: str
    unit: str
    reorder_level: int

    # Method to set data from db to model
    @classmethod
    def from_row(cls, columns, row):
        return cls(**dict(zip(columns, row)))

    def to_dict(self):
        return asdict(self)