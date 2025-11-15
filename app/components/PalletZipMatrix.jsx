import { useState } from "react";
import { TextField, Button, Icon, Page } from "@shopify/polaris";
import { DeleteIcon } from "@shopify/polaris-icons";

export default function PalletZipMatrix({ initialData }) {
  const [zipRanges, setZipRanges] = useState(initialData.zipRanges || [{ from: "", to: "" }]);
  const [palletRanges, setPalletRanges] = useState(initialData.palletRanges || [{ from: "", to: "" }]);
  const [matrix, setMatrix] = useState(initialData.matrix || [[""]]);

  const addZipRange = () => {
    setZipRanges([...zipRanges, { from: "", to: "" }]);
    setMatrix((prev) => prev.map((row) => [...row, ""]));
  };

  const addPalletRange = () => {
    setPalletRanges([...palletRanges, { from: "", to: "" }]);
    setMatrix([...matrix, Array(zipRanges.length).fill("")]);
  };

  const updateZipRange = (index, key, value) => {
    const updated = [...zipRanges];
    updated[index][key] = value;
    setZipRanges(updated);
  };

  const updatePalletRange = (index, key, value) => {
    const updated = [...palletRanges];
    updated[index][key] = value;
    setPalletRanges(updated);
  };

  const updateCell = (rowIdx, colIdx, value) => {
    const updated = [...matrix];
    updated[rowIdx][colIdx] = value;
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

  return (
    <Page fullWidth>
      <form method="POST">
        <input type="hidden" name="zipRanges" value={JSON.stringify(zipRanges)} />
        <input type="hidden" name="palletRanges" value={JSON.stringify(palletRanges)} />
        <input type="hidden" name="matrix" value={JSON.stringify(matrix)} />

        <div style={{ overflowX: "auto" }}>
          <table>
            <thead>
              <tr>
                <th>Pallet \ ZIP</th>
                {zipRanges.map((range, colIdx) => (
                  <th key={colIdx}>
                    <div style={{ display: "flex", gap: 4 }}>
                      <TextField
                        value={range.from}
                        onChange={(v) => updateZipRange(colIdx, "from", v)}
                        placeholder="From"
                      />
                      <TextField
                        value={range.to}
                        onChange={(v) => updateZipRange(colIdx, "to", v)}
                        placeholder="To"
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
                  <Button onClick={addZipRange}>+ ZIP</Button>
                </th>
              </tr>
            </thead>
            <tbody>
              {palletRanges.map((range, rowIdx) => (
                <tr key={rowIdx}>
                  <td>
                    <div style={{ display: "flex", gap: 4 }}>
                      <TextField
                        value={range.from}
                        onChange={(v) => updatePalletRange(rowIdx, "from", v)}
                        placeholder="From"
                      />
                      <TextField
                        value={range.to}
                        onChange={(v) => updatePalletRange(rowIdx, "to", v)}
                        placeholder="To"
                      />
                      <Button
                        icon={DeleteIcon}
                        onClick={() => deletePalletRow(rowIdx)}
                        plain
                        destructive
                      />
                    </div>
                  </td>
                  {matrix[rowIdx].map((value, colIdx) => (
                    <td key={colIdx}>
                      <TextField
                        type="number"
                        value={value}
                        onChange={(v) => updateCell(rowIdx, colIdx, v)}
                      />
                    </td>
                  ))}
                </tr>
              ))}
              <tr>
                <td colSpan={zipRanges.length + 1}>
                  <Button onClick={addPalletRange}>+ Pallet Range</Button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div style={{ marginTop: 16 }}>
          <Button submit primary>Save Matrix</Button>
        </div>
      </form>
    </Page>
  );
}
