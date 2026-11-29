# Owner: Member 04 / Production implementation by Member 10
"""FastAPI v1 endpoints for Fabric & Accessories Procurement (Purchase Orders)."""

from __future__ import annotations

from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.database.session import get_db

router = APIRouter(prefix="/purchases", tags=["Purchases"])


class PurchaseCreateRequest(BaseModel):
    supplier_id: int = Field(..., ge=1)
    invoice_number: str = Field(..., min_length=3, max_length=64)
    total_amount: float = Field(..., ge=0)
    status: str = Field(default="COMPLETED")
    notes: str | None = Field(default=None, max_length=500)


@router.get("")
def list_purchases(db: Session = Depends(get_db)) -> list[dict[str, object]]:
    rows = db.execute(
        text(
            """
            SELECT p.purchase_id, p.supplier_id,
                   COALESCE(s.name, s.supplier_name, 'Supplier #' || p.supplier_id) AS supplier_name,
                   COALESCE(p.invoice_number, 'PO-' || p.purchase_id) AS invoice_number,
                   p.purchase_date, p.total_amount, p.status, p.notes
            FROM purchases p
            LEFT JOIN suppliers s ON s.id = p.supplier_id OR s.supplier_id = p.supplier_id
            ORDER BY p.purchase_id DESC
            """
        )
    ).mappings().all()
    return [dict(r) for r in rows]


@router.get("/{purchase_id}")
def get_purchase(purchase_id: int, db: Session = Depends(get_db)) -> dict[str, object]:
    row = db.execute(
        text(
            """
            SELECT p.purchase_id, p.supplier_id,
                   COALESCE(s.name, s.supplier_name, 'Supplier #' || p.supplier_id) AS supplier_name,
                   COALESCE(p.invoice_number, 'PO-' || p.purchase_id) AS invoice_number,
                   p.purchase_date, p.total_amount, p.status, p.notes
            FROM purchases p
            LEFT JOIN suppliers s ON s.id = p.supplier_id OR s.supplier_id = p.supplier_id
            WHERE p.purchase_id = :pid
            """
        ),
        {"pid": purchase_id},
    ).mappings().one_or_none()
    if row is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Purchase order not found.")
    return dict(row)


@router.post("", status_code=status.HTTP_201_CREATED)
def create_purchase(payload: PurchaseCreateRequest, db: Session = Depends(get_db)) -> dict[str, object]:
    now_str = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S")
    res = db.execute(
        text(
            """
            INSERT INTO purchases (supplier_id, invoice_number, purchase_date, total_amount, status, notes)
            VALUES (:supplier_id, :invoice_number, :purchase_date, :total_amount, :status, :notes)
            """
        ),
        {
            "supplier_id": payload.supplier_id,
            "invoice_number": payload.invoice_number.strip(),
            "purchase_date": now_str,
            "total_amount": payload.total_amount,
            "status": payload.status.upper(),
            "notes": payload.notes,
        },
    )
    db.commit()
    return get_purchase(int(res.lastrowid), db=db)
