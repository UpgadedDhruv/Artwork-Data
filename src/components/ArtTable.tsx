import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { InputNumber } from "primereact/inputnumber";
import { OverlayPanel } from "primereact/overlaypanel";
import { Button } from "primereact/button";
import { useEffect, useState, useRef } from "react";
import { fetchArtworks } from "../api/artworks";
import type { Artwork } from "../types/artwork";

export default function ArtTable() {
  const [rows, setRows] = useState<Artwork[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);

  // 🔑 Persistent selection state
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [deselectedIds, setDeselectedIds] = useState<Set<number>>(new Set());
  const [selectCount, setSelectCount] = useState<number | null>(null);
  const [remainingSelect, setRemainingSelect] = useState(0);
  const previousPageRef = useRef(1);
  const op = useRef<OverlayPanel>(null);

  const rowsPerPage = 12;

  const loadData = async (page: number) => {
    setLoading(true);
    const res = await fetchArtworks(page, rowsPerPage);
    setTotal(res.pagination.total);
    setLoading(false);
    return res.data;
  };

  useEffect(() => {
    const fetchData = async () => {
      const data = await loadData(page);
      setRows(data);
      if (remainingSelect > 0 && page > previousPageRef.current) {
        const toSelect = Math.min(remainingSelect, data.length);
        const ids = data.slice(0, toSelect).map((r) => r.id);
        const newSelectedIds = new Set(selectedIds);
        ids.forEach((id) => newSelectedIds.add(id));
        setSelectedIds(newSelectedIds);
        setRemainingSelect(remainingSelect - toSelect);
      }
      previousPageRef.current = page;
    };
    fetchData();
  }, [page, remainingSelect, selectedIds]);

  // Calculate selected rows for current page
  const selectedRows = rows.filter(
    (r) => selectedIds.has(r.id) && !deselectedIds.has(r.id)
  );

  const onSelectionChange = (e: { value: Artwork[] }) => {
    const currentPageIds = rows.map((r) => r.id);
    const newSelectedIds = new Set(selectedIds);
    const newDeselectedIds = new Set(deselectedIds);

    currentPageIds.forEach((id) => {
      const isChecked = e.value.some((r: Artwork) => r.id === id);
      if (isChecked) {
        newSelectedIds.add(id);
        newDeselectedIds.delete(id);
      } else {
        newDeselectedIds.add(id);
      }
    });

    setSelectedIds(newSelectedIds);
    setDeselectedIds(newDeselectedIds);
  };

  const handleSelectRows = () => {
    const count = selectCount ?? 0;
    if (count > rows.length) {
      const ids = rows.map((r) => r.id);
      const newSelectedIds = new Set(ids);
      setSelectedIds(newSelectedIds);
      setDeselectedIds(new Set());
      setRemainingSelect(count - rows.length);
    } else {
      const ids = rows.slice(0, count).map((r) => r.id);
      const newSelectedIds = new Set(ids);
      setSelectedIds(newSelectedIds);
      setDeselectedIds(new Set());
      setRemainingSelect(0);
    }
  };

  const totalSelectedCount = Math.max(
    0,
    selectedIds.size - deselectedIds.size + remainingSelect
  );

  return (
    <>
      <div
        style={{
          display: "flex",
          justifyContent: "flex-start",
          alignItems: "center",
          marginBottom: 12,
        }}
      >
        <div
          style={{
            fontWeight: 600,
            color: "#2563eb",
          }}
        >
          Selected: {totalSelectedCount} rows
        </div>
      </div>

      <DataTable
        value={rows}
        lazy
        loading={loading}
        paginator
        rows={rowsPerPage}
        totalRecords={total}
        first={(page - 1) * rowsPerPage}
        onPage={(e) => setPage(Math.floor(e.first / rowsPerPage) + 1)}
        selection={selectedRows}
        onSelectionChange={onSelectionChange}
        selectionMode="checkbox"
        dataKey="id"
        paginatorLeft={
          <div style={{ fontSize: "14px", color: "#666" }}>
            Showing {(page - 1) * rowsPerPage + 1} to{" "}
            {Math.min(page * rowsPerPage, total)} of {total} entries
          </div>
        }
      >
        <Column selectionMode="multiple" headerStyle={{ width: "3rem" }} />
        <Column
          field="title"
          header={
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <Button
                icon="pi pi-chevron-down"
                onClick={(e) => op.current?.show(e, e.currentTarget)}
                style={{ border: "none", boxShadow: "none" }}
              />
              Title
            </div>
          }
        />
        <Column field="place_of_origin" header="Place of Origin" />
        <Column field="artist_display" header="Artist" />
        <Column field="inscriptions" header="Inscriptions" />
        <Column field="date_start" header="Start Date" />
        <Column field="date_end" header="End Date" />
      </DataTable>
      <OverlayPanel ref={op} style={{ backgroundColor: "white" }}>
        <div style={{ gap: "8px" }}>
          <InputNumber
            value={selectCount}
            onValueChange={(e) => setSelectCount(e.value ?? 0)}
            placeholder="Enter number"
            min={1}
            max={100}
          />
          <Button
            style={{ marginLeft: "8px", background: "blue" }}
            label="select"
            onClick={handleSelectRows}
          />
        </div>
      </OverlayPanel>
    </>
  );
}
