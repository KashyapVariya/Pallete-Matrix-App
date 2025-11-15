import { useState } from "react";
import {
  TextField,
  Button,
  Page,
  Spinner,
} from "@shopify/polaris";
import { DeleteIcon } from "@shopify/polaris-icons";
import { json } from "@remix-run/node";
import { useFetcher, useLoaderData } from "@remix-run/react";
import prisma from "../db.server";

export const loader = async () => {
  const zipRanges = await prisma.zipRange.findMany({
    orderBy: [
      { from: "asc" },
      { to: "asc" },
    ],
  });

  const palletRanges = await prisma.palletRange.findMany({
    orderBy: [
      { from: "asc" },
      { to: "asc" },
    ],
  });

  const prices = await prisma.price.findMany();

  const matrix = palletRanges.map((pallet) =>
    zipRanges.map((zip) => {
      const match = prices.find(
        (p) => p.zipRangeId === zip.id && p.palletRangeId === pallet.id
      );
      return match ? String(match.value) : "";
    })
  );

  return json({ zipRanges, palletRanges, matrix });
};

export const action = async ({ request }) => {
  const formData = await request.formData();
  const raw = formData.get("matrixData");

  if (!raw) {
    return json({ error: "No matrix data" }, { status: 400 });
  }

  const parsed = JSON.parse(raw);
  let { zipRanges, palletRanges, matrix } = parsed;

  zipRanges = zipRanges.filter(
    ({ from, to }) => parseInt(from) > 0 && parseInt(to) > 0
  );

  palletRanges = palletRanges.filter(
    ({ from, to }) => parseInt(from) > 0 && parseInt(to) > 0
  );

  if (zipRanges.length === 0 || palletRanges.length === 0) {
    return json({ error: "Please enter valid ZIP and pallet ranges." }, { status: 400 });
  }

  await prisma.price.deleteMany();
  await prisma.zipRange.deleteMany();
  await prisma.palletRange.deleteMany();

  const zipRecords = await Promise.all(
    zipRanges.map(({ from, to }) =>
      prisma.zipRange.create({ data: { from: parseInt(from), to: parseInt(to) } })
    )
  );

  const palletRecords = await Promise.all(
    palletRanges.map(({ from, to }) =>
      prisma.palletRange.create({ data: { from: parseInt(from), to: parseInt(to) } })
    )
  );

  // Map filtered matrix based on the kept zip/pallet ranges
  const filteredMatrix = matrix
    .slice(0, palletRecords.length)
    .map((row) => row.slice(0, zipRecords.length));

  // Save only valid prices
  const prices = [];
  for (let r = 0; r < palletRecords.length; r++) {
    for (let c = 0; c < zipRecords.length; c++) {
      const val = parseInt(filteredMatrix[r][c]);
      if (!isNaN(val) && val > 0) {
        prices.push({
          zipRangeId: zipRecords[c].id,
          palletRangeId: palletRecords[r].id,
          value: val,
        });
      }
    }
  }

  await prisma.price.createMany({ data: prices });

  return json({ success: true });
};

// --- COMPONENT ---
export default function PalletZipMatrix() {
  const loaderData = useLoaderData();
  const fetcher = useFetcher();

  const initialZip = loaderData.zipRanges.length
    ? loaderData.zipRanges
    : Array(4).fill(0).map(() => ({ from: "", to: "" }));

  const initialPallet = loaderData.palletRanges.length
    ? loaderData.palletRanges
    : Array(4).fill(0).map(() => ({ from: "", to: "" }));

  const initialMatrix = loaderData.matrix.length
    ? loaderData.matrix
    : Array(4).fill(null).map(() => Array(4).fill(""));

  const [zipRanges, setZipRanges] = useState(initialZip);
  const [palletRanges, setPalletRanges] = useState(initialPallet);
  const [matrix, setMatrix] = useState(initialMatrix);

  const addZipRange = () => {
    setZipRanges([...zipRanges, { from: "", to: "" }]);
    setMatrix((prev) => prev.map((row) => [...row, ""]));
  };

  const addPalletRange = () => {
    setPalletRanges([...palletRanges, { from: "", to: "" }]);
    setMatrix([...matrix, Array(zipRanges.length).fill("")]);
  };

  const updateZipRange = (i, key, value) => {
    const updated = [...zipRanges];
    updated[i][key] = value;
    setZipRanges(updated);
  };

  const updatePalletRange = (i, key, value) => {
    const updated = [...palletRanges];
    updated[i][key] = value;
    setPalletRanges(updated);
  };

  const updateCell = (r, c, value) => {
    const updated = [...matrix];
    updated[r][c] = value;
    setMatrix(updated);
  };

  const deleteZipColumn = (colIdx) => {
    setZipRanges(zipRanges.filter((_, i) => i !== colIdx));
    setMatrix(matrix.map((row) => row.filter((_, i) => i !== colIdx)));
  };

  const deletePalletRow = (rowIdx) => {
    setPalletRanges(palletRanges.filter((_, i) => i !== rowIdx));
    setMatrix(matrix.filter((_, i) => i !== rowIdx));
  };

  const handleSave = () => {
    const form = new FormData();
    form.append("matrixData", JSON.stringify({ zipRanges, palletRanges, matrix }));
    fetcher.submit(form, { method: "post" });
  };

  return (
    <Page fullWidth>
      <div style={{ overflowX: "auto" }}>
        <table style={{ borderCollapse: "collapse", width: "100%" }}>
          <thead>
            <tr>
              <th></th>
              {zipRanges.map((range, colIdx) => (
                <th key={colIdx} style={{ minWidth: 200 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <TextField
                      value={range.from}
                      onChange={(v) => updateZipRange(colIdx, "from", v)}
                      placeholder="From"
                      label=""
                      autoComplete="off"
                    />
                    <TextField
                      value={range.to}
                      onChange={(v) => updateZipRange(colIdx, "to", v)}
                      placeholder="To"
                      label=""
                      autoComplete="off"
                    />
                    <Button
                      icon={DeleteIcon}
                      onClick={() => deleteZipColumn(colIdx)}
                      plain
                      destructive
                    />
                  </div>
                </th>
              ))}
              <th>
                <div style={{ width: 150 }}>
                  <Button onClick={addZipRange}>+ Add ZIP Range</Button>
                </div>
              </th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th style={{ minWidth: 150 }}>Pallet Ranges</th>
            </tr>
            {palletRanges.map((range, rowIdx) => (
              <tr key={rowIdx}>
                <td>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <TextField
                      value={range.from}
                      onChange={(v) => updatePalletRange(rowIdx, "from", v)}
                      placeholder="From"
                      label=""
                      autoComplete="off"
                    />
                    <TextField
                      value={range.to}
                      onChange={(v) => updatePalletRange(rowIdx, "to", v)}
                      placeholder="To"
                      label=""
                      autoComplete="off"
                    />
                    <Button
                      icon={DeleteIcon}
                      onClick={() => deletePalletRow(rowIdx)}
                      plain
                      destructive
                    />
                  </div>
                </td>
                {matrix[rowIdx]?.map((value, colIdx) => (
                  <td key={colIdx}>
                    <TextField
                      type="number"
                      value={value}
                      onChange={(v) => updateCell(rowIdx, colIdx, v)}
                      label=""
                      autoComplete="off"
                    />
                  </td>
                ))}
              </tr>
            ))}
            <tr>
              <td colSpan={zipRanges.length + 2}>
                <Button onClick={addPalletRange}>+ Add Pallet Range</Button>
              </td>
            </tr>
          </tbody>
        </table>

        <div style={{ marginTop: 16 }}>
          <Button primary onClick={handleSave} loading={fetcher.state !== "idle"}>
            {fetcher.state !== "idle" ? <Spinner size="small" /> : "Save Matrix"}
          </Button>
        </div>
      </div>
    </Page>
  );
}
