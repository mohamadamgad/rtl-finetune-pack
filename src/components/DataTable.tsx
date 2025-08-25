import * as React from "react";

export interface Row {
  id: string;
  name: string;
  age: number;
}
interface DataTableProps {
  rows: Row[];
  pageSize?: number;
}

export function DataTable({ rows, pageSize = 5 }: DataTableProps) {
  const [query, setQuery] = React.useState("");
  const [sort, setSort] = React.useState<{ key: "name" | "age"; dir: "asc" | "desc" }>({
    key: "name",
    dir: "asc",
  });
  const [page, setPage] = React.useState(1);

  const filtered = React.useMemo(
    () => rows.filter(r => r.name.toLowerCase().includes(query.toLowerCase())),
    [rows, query]
  );

  const sorted = React.useMemo(() => {
    return [...filtered].sort((a, b) => {
      const aV = a[sort.key];
      const bV = b[sort.key];
      const cmp = aV < bV ? -1 : aV > bV ? 1 : 0;
      return sort.dir === "asc" ? cmp : -cmp;
    });
  }, [filtered, sort]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const pageRows = sorted.slice((page - 1) * pageSize, page * pageSize);

  React.useEffect(() => {
    setPage(1);
  }, [query, pageSize]);

  return (
    <div>
      <label htmlFor="filter">Filter</label>
      <input
        id="filter"
        placeholder="Search name…"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />

      <table>
        <thead>
          <tr>
            <th>
              <button
                aria-label="Sort by name"
                onClick={() =>
                  setSort((s) => ({ key: "name", dir: s.key === "name" && s.dir === "asc" ? "desc" : "asc" }))
                }
              >
                Name {sort.key === "name" ? (sort.dir === "asc" ? "▲" : "▼") : ""}
              </button>
            </th>
            <th>
              <button
                aria-label="Sort by age"
                onClick={() =>
                  setSort((s) => ({ key: "age", dir: s.key === "age" && s.dir === "asc" ? "desc" : "asc" }))
                }
              >
                Age {sort.key === "age" ? (sort.dir === "asc" ? "▲" : "▼") : ""}
              </button>
            </th>
          </tr>
        </thead>
        <tbody>
          {pageRows.length ? (
            pageRows.map((r) => (
              <tr key={r.id}>
                <td>{r.name}</td>
                <td>{r.age}</td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={2}>No results</td>
            </tr>
          )}
        </tbody>
      </table>

      <nav aria-label="Pagination">
        <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}>
          Prev
        </button>
        <span aria-live="polite" style={{ padding: "0 8px" }}>
          Page {page} of {totalPages}
        </span>
        <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages}>
          Next
        </button>
      </nav>
    </div>
  );
}
